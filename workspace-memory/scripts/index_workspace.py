#!/usr/bin/env python3
"""
Index all workspace files using txtai for semantic search.
Usage: python index_workspace.py [workspace_path] [index_path]

Note: Run with the txtai venv Python:
  ~/.openclaw/workspace/txtai-uv/bin/python index_workspace.py
"""
import os
import sys
from pathlib import Path

from txtai import Embeddings

def index_workspace(
    workspace_path="~/.openclaw/workspace",
    index_path="~/.openclaw/workspace/.txtai-index",
    extensions=None
):
    """Index all text files in the workspace."""
    
    if extensions is None:
        # Common text file extensions to index
        extensions = {
            '.md', '.txt', '.py', '.js', '.ts', '.jsx', '.tsx',
            '.json', '.yaml', '.yml', '.toml', '.sh', '.zsh',
            '.rs', '.go', '.rb', '.java', '.c', '.cpp', '.h',
            '.swift', '.kt', '.scala', '.php', '.html', '.css',
            '.sql', '.graphql', '.proto'
        }
    
    workspace = Path(workspace_path).expanduser()
    index_file = Path(index_path).expanduser()
    
    print(f"Indexing workspace: {workspace}")
    print(f"Index will be saved to: {index_file}")
    
    # Collect files to index
    files_to_index = []
    skip_dirs = {'.git', '.venv', 'venv', 'node_modules', '__pycache__', 
                 '.txtai-index', 'txtai-uv', 'txtai-test'}
    
    for file_path in workspace.rglob("*"):
        # Skip directories we don't want to index
        if any(skip_dir in str(file_path) for skip_dir in skip_dirs):
            continue
            
        if file_path.is_file() and file_path.suffix in extensions:
            try:
                # Read file content
                content = file_path.read_text(encoding='utf-8', errors='ignore')
                
                # Get relative path for the ID
                rel_path = str(file_path.relative_to(workspace))
                
                # Skip empty files
                if content.strip():
                    files_to_index.append((rel_path, content, None))
                    
            except Exception as e:
                print(f"  Warning: Could not read {file_path}: {e}")
    
    print(f"\nFound {len(files_to_index)} files to index")
    
    if not files_to_index:
        print("No files found to index!")
        return False
    
    # Initialize embeddings
    print("\nInitializing txtai embeddings...")
    embeddings = Embeddings(
        path="sentence-transformers/all-MiniLM-L6-v2",
        content=True  # Store content in SQLite
    )
    
    # Index files
    print("Indexing files (this may take a moment)...")
    embeddings.index(files_to_index)
    
    # Save index
    print(f"Saving index to {index_file}...")
    index_file.parent.mkdir(parents=True, exist_ok=True)
    embeddings.save(str(index_file))
    
    print(f"\n✅ Indexed {len(files_to_index)} files successfully!")
    print(f"Index saved to: {index_file}")
    
    return True

if __name__ == "__main__":
    # Allow command line override
    workspace = sys.argv[1] if len(sys.argv) > 1 else "~/.openclaw/workspace"
    index = sys.argv[2] if len(sys.argv) > 2 else "~/.openclaw/workspace/.txtai-index"
    
    try:
        index_workspace(workspace, index)
    except Exception as e:
        print(f"\n❌ Indexing failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

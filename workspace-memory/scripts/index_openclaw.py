#!/usr/bin/env python3
"""
Index OpenClaw source code for documentation/code search.
Usage: python index_openclaw.py [openclaw_src_path] [index_path]
"""
import os
import sys
from pathlib import Path

from txtai import Embeddings

def index_openclaw(
    src_path="~/projects/openclaw-src",
    index_path="~/.openclaw/workspace/.txtai-openclaw-index",
    extensions=None
):
    """Index OpenClaw source files for documentation search."""
    
    if extensions is None:
        # Focus on documentation and source code
        extensions = {
            '.md', '.txt',           # Documentation
            '.py', '.js', '.ts',     # Source code
            '.json', '.yaml', '.yml', # Configs
            '.sh', '.zsh',           # Scripts
            '.rs', '.go', '.rb',     # Other languages
            '.toml', '.ini',         # Config files
        }
    
    src = Path(src_path).expanduser()
    index_file = Path(index_path).expanduser()
    
    print(f"Indexing OpenClaw source: {src}")
    print(f"Index will be saved to: {index_file}")
    
    # Collect files
    files_to_index = []
    skip_dirs = {'.git', 'node_modules', '__pycache__', 'dist', 'build', 
                 '.next', 'coverage', '.turbo'}
    
    for file_path in src.rglob("*"):
        # Skip unwanted directories
        if any(skip_dir in str(file_path) for skip_dir in skip_dirs):
            continue
            
        if file_path.is_file() and file_path.suffix in extensions:
            try:
                content = file_path.read_text(encoding='utf-8', errors='ignore')
                rel_path = str(file_path.relative_to(src))
                
                if content.strip():
                    files_to_index.append((rel_path, content, None))
                    
            except Exception as e:
                print(f"  Warning: Could not read {file_path}: {e}")
    
    print(f"\nFound {len(files_to_index)} files to index")
    
    if not files_to_index:
        print("No files found! Is OpenClaw source at ~/projects/openclaw-src?")
        return False
    
    # Initialize embeddings
    print("\nInitializing txtai embeddings...")
    embeddings = Embeddings(
        path="sentence-transformers/all-MiniLM-L6-v2",
        content=True
    )
    
    # Index
    print("Indexing OpenClaw files...")
    embeddings.index(files_to_index)
    
    # Save
    print(f"Saving index to {index_file}...")
    index_file.parent.mkdir(parents=True, exist_ok=True)
    embeddings.save(str(index_file))
    
    print(f"\n✅ Indexed {len(files_to_index)} OpenClaw files!")
    return True

if __name__ == "__main__":
    src = sys.argv[1] if len(sys.argv) > 1 else "~/projects/openclaw-src"
    index = sys.argv[2] if len(sys.argv) > 2 else "~/.openclaw/workspace/.txtai-openclaw-index"
    
    try:
        index_openclaw(src, index)
    except Exception as e:
        print(f"\n❌ Indexing failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

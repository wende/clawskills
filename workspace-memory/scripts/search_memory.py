#!/usr/bin/env python3
"""
Search the workspace memory index using txtai.
Usage: python search_memory.py "your query here" [--limit N] [--full]

Note: Run with the txtai venv Python:
  ~/.openclaw/workspace/txtai-uv/bin/python search_memory.py "query"
"""
import os
import sys
import argparse
from pathlib import Path

from txtai import Embeddings

def search_memory(query, index_path="~/.openclaw/workspace/.txtai-index", 
                  limit=5, show_content=False):
    """Search the memory index."""
    
    index_file = Path(index_path).expanduser()
    
    if not index_file.exists():
        print(f"❌ Index not found at {index_file}")
        print("Run index_workspace.py first to create the index.")
        return False
    
    # Load the index
    with Embeddings().load(str(index_file)) as embeddings:
        # Search
        results = embeddings.search(query, limit=limit)
        
        if not results:
            print(f"No results found for: '{query}'")
            return True
        
        print(f"\n🔍 Results for: '{query}'")
        print("=" * 60)
        
        for i, result in enumerate(results, 1):
            if isinstance(result, dict):
                file_path = result.get('id', 'unknown')
                score = result.get('score', 0)
                text = result.get('text', '')
            else:
                file_path, score = result
                text = ''
            
            print(f"\n{i}. {file_path}")
            print(f"   Score: {score:.3f}")
            
            if show_content and text:
                # Show first 500 chars of content
                preview = text[:500].replace('\n', ' ')
                if len(text) > 500:
                    preview += "..."
                print(f"   Preview: {preview}")
        
        print(f"\n{'=' * 60}")
        print(f"Found {len(results)} result(s)")
    
    return True

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Search workspace memory')
    parser.add_argument('query', help='Search query')
    parser.add_argument('--limit', '-l', type=int, default=5, 
                       help='Number of results (default: 5)')
    parser.add_argument('--full', '-f', action='store_true',
                       help='Show full content preview')
    parser.add_argument('--index', '-i', 
                       default='~/.openclaw/workspace/.txtai-index',
                       help='Path to index (default: ~/.txtai-index)')
    
    args = parser.parse_args()
    
    try:
        search_memory(args.query, args.index, args.limit, args.full)
    except Exception as e:
        print(f"\n❌ Search failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

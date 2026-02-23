#!/usr/bin/env python3
"""
Search OpenClaw source code documentation.
Usage: python search_openclaw.py "query" [--limit N] [--full]
"""
import os
import sys
import argparse
from pathlib import Path

from txtai import Embeddings

def search_openclaw(query, 
                    index_path="~/.openclaw/workspace/.txtai-openclaw-index",
                    limit=5, show_content=False):
    """Search the OpenClaw documentation index."""
    
    index_file = Path(index_path).expanduser()
    
    if not index_file.exists():
        print(f"❌ OpenClaw index not found at {index_file}")
        print("Run: index_openclaw.py")
        return False
    
    with Embeddings().load(str(index_file)) as embeddings:
        results = embeddings.search(query, limit=limit)
        
        if not results:
            print(f"No results for: '{query}'")
            return True
        
        print(f"\n🔍 OpenClaw Results: '{query}'")
        print("=" * 70)
        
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
                preview = text[:500].replace('\n', ' ')
                if len(text) > 500:
                    preview += "..."
                print(f"   Preview: {preview}")
        
        print(f"\n{'=' * 70}")
        print(f"Found {len(results)} result(s)")
    
    return True

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Search OpenClaw source')
    parser.add_argument('query', help='Search query')
    parser.add_argument('--limit', '-l', type=int, default=5)
    parser.add_argument('--full', '-f', action='store_true')
    
    args = parser.parse_args()
    
    try:
        search_openclaw(args.query, limit=args.limit, show_content=args.full)
    except Exception as e:
        print(f"\n❌ Search failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

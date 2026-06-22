"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, MessageSquare, Network, Folder, Wrench, Search as SearchIcon, SearchX, Loader2 } from 'lucide-react';
import { searchMemories } from '@/lib/api';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);
    try {
      const data = await searchMemories('demo-user-123', query);
      setResults(data.results || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 bg-white border-r flex flex-col hidden md:flex">
        <div className="p-4 border-b">
          <Link href="/" className="text-xl font-bold text-blue-600">DevOps Copilot</Link>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link href="/chat" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <MessageSquare size={20} /> Chat
          </Link>
          <Link href="/graph" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Network size={20} /> Knowledge Graph
          </Link>
          <Link href="/projects" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Folder size={20} /> Projects
          </Link>
          <Link href="/skills" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Wrench size={20} /> Skills & Tools
          </Link>
          <Link href="/search" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-700 font-medium">
            <SearchIcon size={20} /> Semantic Search
          </Link>
        </nav>
      </div>

      <div className="flex-1 overflow-auto p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Semantic Search</h2>
        <p className="text-gray-600 mb-8">Search across all your past conversations, skills, and tracked incidents using natural language.</p>

        <form onSubmit={handleSearch} className="mb-8 relative max-w-2xl">
          <div className="relative">
            <input
               type="text"
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               placeholder="e.g. 'What projects used AWS?'"
               className="w-full pl-4 pr-12 py-4 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
               type="submit"
               disabled={isSearching}
               className="absolute right-2 top-2 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
               {isSearching ? <Loader2 size={20} className="animate-spin" /> : <SearchIcon size={20} />}
            </button>
          </div>
        </form>

        {hasSearched && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Results</h3>
            {results.length === 0 && !isSearching ? (
               <div className="flex flex-col items-center justify-center py-12 text-gray-400 bg-white rounded-xl border border-dashed">
                 <SearchX size={48} className="mb-4" />
                 <p>No semantic matches found for your query.</p>
               </div>
            ) : (
               results.map((res, idx) => (
                 <div key={idx} className="bg-white p-6 rounded-xl border shadow-sm flex flex-col">
                   <div className="flex items-center gap-2 mb-2">
                     <span className="text-xs font-semibold px-2 py-1 rounded bg-blue-100 text-blue-700 capitalize">{res.type}</span>
                     <span className="text-xs text-gray-400">{new Date(res.timestamp).toLocaleString()}</span>
                   </div>
                   <p className="text-gray-800">{res.summary}</p>
                 </div>
               ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

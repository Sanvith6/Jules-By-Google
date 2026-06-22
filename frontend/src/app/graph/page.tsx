import Link from 'next/link';
import { LayoutDashboard, MessageSquare, Network, Folder, Wrench, Search as SearchIcon } from 'lucide-react';
import GraphVisualization from '@/components/GraphVisualization';

export default function GraphPage() {
  const userId = "demo-user-123";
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
          <Link href="/graph" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-700 font-medium">
            <Network size={20} /> Knowledge Graph
          </Link>
          <Link href="/projects" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Folder size={20} /> Projects
          </Link>
          <Link href="/skills" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Wrench size={20} /> Skills & Tools
          </Link>
          <Link href="/search" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <SearchIcon size={20} /> Semantic Search
          </Link>
        </nav>
      </div>
      <div className="flex-1 flex flex-col p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Memory Graph</h2>
          <p className="text-gray-500">Visualizing your connected skills, projects, and tool preferences over time.</p>
        </div>
        <div className="flex-1 bg-white rounded-lg shadow-sm">
           <GraphVisualization userId={userId} />
        </div>
      </div>
    </div>
  );
}

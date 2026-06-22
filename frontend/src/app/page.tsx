import Link from 'next/link';
import { LayoutDashboard, MessageSquare, Network, Folder, Wrench, Settings, Search as SearchIcon } from 'lucide-react';
import MemoryTimeline from '@/components/MemoryTimeline';

export default function DashboardPage() {
  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 bg-white border-r flex flex-col hidden md:flex">
        <div className="p-4 border-b">
          <Link href="/" className="text-xl font-bold text-blue-600">DevOps Copilot</Link>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-700 font-medium">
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
          <Link href="/search" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <SearchIcon size={20} /> Semantic Search
          </Link>
        </nav>
        <div className="p-4 border-t">
          <Link href="/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
             <Settings size={20} /> Settings
          </Link>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Welcome back, Demo User!</h2>
        <p className="text-gray-600 mb-8">Here&apos;s a summary of what your Copilot remembers.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2"><MessageSquare size={18} className="text-blue-500"/> Recent Chats</h3>
            <p className="text-sm text-gray-500">Ask your copilot to continue debugging Kubernetes or exploring observability tools.</p>
            <Link href="/chat" className="mt-4 inline-block text-blue-600 text-sm font-medium hover:underline">Go to Chat &rarr;</Link>
          </div>
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2"><Network size={18} className="text-emerald-500"/> Memory Graph</h3>
            <p className="text-sm text-gray-500">Your profile contains connected nodes based on past conversations.</p>
            <Link href="/graph" className="mt-4 inline-block text-blue-600 text-sm font-medium hover:underline">View Graph &rarr;</Link>
          </div>
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2"><Folder size={18} className="text-amber-500"/> Active Projects</h3>
            <p className="text-sm text-gray-500">Manage projects the copilot has extracted from your context.</p>
            <Link href="/projects" className="mt-4 inline-block text-blue-600 text-sm font-medium hover:underline">Manage Projects &rarr;</Link>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm">
           <h3 className="font-semibold text-lg mb-4 text-gray-800">Memory Timeline</h3>
           <MemoryTimeline userId="demo-user-123" />
        </div>
      </div>
    </div>
  );
}

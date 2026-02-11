import { Link } from "wouter";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 text-gray-900">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center text-center max-w-md mx-4">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
          <AlertCircle size={32} />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">404</h1>
        <p className="text-lg text-gray-500 mb-8">Oops! The page you're looking for seems to have wandered off.</p>
        <Link href="/" className="w-full py-3 px-6 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors">
          Return Home
        </Link>
      </div>
    </div>
  );
}

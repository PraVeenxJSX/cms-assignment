import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <FileText className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">CMS</span>
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
            >
              Home
            </Link>
            <Link
              to="/pages"
              className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
            >
              Pages
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPage } from '../store/slices/pagesSlice';
import { ChevronLeft, Edit, Calendar, Tag } from 'lucide-react';
import { BlockRenderer } from '../components/BlockRenderer';

const PageView = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { currentPage, isLoading, error } = useSelector((state) => state.pages);

  useEffect(() => {
    if (slug) {
      dispatch(fetchPage(slug));
    }
  }, [dispatch, slug]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Link to="/pages" className="text-primary-600 hover:text-primary-800 mt-4 inline-block">
          Back to Pages
        </Link>
      </div>
    );
  }

  if (!currentPage) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Page not found</p>
        <Link to="/pages" className="text-primary-600 hover:text-primary-800 mt-4 inline-block">
          Back to Pages
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <Link
            to="/pages"
            className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Pages
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{currentPage.title}</h1>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Tag className="h-4 w-4" />
              {currentPage.slug}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(currentPage.updatedAt).toLocaleDateString()}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
              currentPage.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {currentPage.isPublished ? 'Published' : 'Draft'}
            </span>
          </div>
          {currentPage.description && (
            <p className="mt-3 text-gray-600">{currentPage.description}</p>
          )}
        </div>
        <Link
          to={`/pages/edit/${currentPage._id}`}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Edit className="h-4 w-4 mr-2" />
          Edit Page
        </Link>
      </div>

      {/* Content */}
      <div className="bg-white shadow rounded-lg p-8">
        <BlockRenderer blocks={currentPage.blocks || []} />
      </div>
    </div>
  );
};

export default PageView;
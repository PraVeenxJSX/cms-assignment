import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { ChevronLeft, Calendar, Tag, Clock } from 'lucide-react';
import { BlockRenderer } from '../components/BlockRenderer';

const PageDetail = () => {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPage();
  }, [slug]);

  const fetchPage = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`/content/pages/${slug}`);
      setPage(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load page');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Page Not Found</h1>
          <p className="text-gray-600 mb-8">{error || 'The page you are looking for does not exist'}</p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            to="/pages"
            className="inline-flex items-center text-sm text-gray-500 hover:text-primary-600 mb-4"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Pages
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {page.title}
          </h1>
          {page.description && (
            <p className="text-xl text-gray-600 mb-6">{page.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(page.publishedAt || page.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Last updated: {new Date(page.updatedAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Tag className="h-4 w-4" />
              {page.slug}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <article className="bg-white rounded-lg shadow-sm p-8 md:p-12">
          {page.blocks && page.blocks.length > 0 ? (
            <BlockRenderer blocks={page.blocks} />
          ) : (
            <p className="text-gray-600">No content available</p>
          )}
        </article>

        {/* Footer Navigation */}
        <div className="mt-12 flex justify-center">
          <Link
            to="/pages"
            className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            Back to All Pages
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PageDetail;
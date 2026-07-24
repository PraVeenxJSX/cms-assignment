import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPage, createPage, updatePage, clearCurrentPage, updateCurrentPageBlocks } from '../store/slices/pagesSlice';
import { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Code,
  Table as TableIcon,
  Type,
  Plus,
  Save,
  ChevronLeft,
  X
} from 'lucide-react';
import { BlockRenderer } from '../components/BlockRenderer';

const PageEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentPage, isSaving, error } = useSelector((state) => state.pages);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [blocks, setBlocks] = useState([]);
  const [editor, setEditor] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [tableData, setTableData] = useState({ headers: [], rows: [] });
  const [showEquationModal, setShowEquationModal] = useState(false);
  const [equation, setEquation] = useState('');

  // Initialize editor
  useEffect(() => {
    const newEditor = new Editor({
      extensions: [
        StarterKit,
        Placeholder.configure({
          placeholder: 'Write something amazing...'
        }),
        Table.configure({
          resizable: true
        }),
        TableRow,
        TableHeader,
        TableCell
      ],
      content: '',
      onUpdate: ({ editor }) => {
        const html = editor.getHTML();
        setBlocks(prev => [...prev, {
          type: 'paragraph',
          data: { html, text: editor.getText() }
        }]);
      }
    });
    setEditor(newEditor);

    return () => {
      newEditor.destroy();
    };
  }, []);

  // Load page for editing
  useEffect(() => {
    if (id) {
      dispatch(fetchPage(id)).then((action) => {
        if (action.payload) {
          setTitle(action.payload.title);
          setSlug(action.payload.slug);
          setDescription(action.payload.description || '');
          setIsPublished(action.payload.isPublished || false);
          setBlocks(action.payload.blocks || []);
        }
      });
    } else {
      dispatch(clearCurrentPage());
    }
  }, [dispatch, id]);

  // Save page
  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please enter a page title');
      return;
    }

    const pageData = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description,
      blocks,
      isPublished
    };

    if (id) {
      await dispatch(updatePage({ id, data: pageData }));
    } else {
      await dispatch(createPage(pageData));
    }

    navigate('/pages');
  };

  // Add different block types
  const addHeaderBlock = () => {
    setBlocks([...blocks, { type: 'header', data: { text: '' }, order: blocks.length }]);
  };

  const addListBlock = () => {
    setBlocks([...blocks, { type: 'list', data: { items: [''] }, order: blocks.length }]);
  };

  const addNestedListBlock = () => {
    setBlocks([...blocks, {
      type: 'nested-list',
      data: { items: [{ text: '', nested: [''] }] },
      order: blocks.length
    }]);
  };

  const openTableModal = () => {
    setTableData({ headers: [], rows: [] });
    setShowTableModal(true);
  };

  const addTableBlock = () => {
    if (tableData.headers.length > 0 && tableData.rows.length > 0) {
      setBlocks([...blocks, {
        type: 'table',
        data: { headers: tableData.headers, rows: tableData.rows },
        order: blocks.length
      }]);
      setShowTableModal(false);
      setTableData({ headers: [], rows: [] });
    }
  };

  const openEquationModal = () => {
    setShowEquationModal(true);
  };

  const addEquationBlock = (displayMode = false) => {
    if (equation.trim()) {
      setBlocks([...blocks, {
        type: 'equation',
        data: { equation: equation.trim(), displayMode },
        order: blocks.length
      }]);
      setShowEquationModal(false);
      setEquation('');
    }
  };

  const updateBlock = (index, updates) => {
    const newBlocks = [...blocks];
    newBlocks[index] = { ...newBlocks[index], ...updates };
    setBlocks(newBlocks);
    dispatch(updateCurrentPageBlocks(newBlocks));
  };

  const deleteBlock = (index) => {
    setBlocks(blocks.filter((_, i) => i !== index));
  };

  const moveBlock = (fromIndex, toIndex) => {
    const newBlocks = [...blocks];
    const [moved] = newBlocks.splice(fromIndex, 1);
    newBlocks.splice(toIndex, 0, moved);
    setBlocks(newBlocks);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate('/pages')}
          className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Pages
        </button>
        <h2 className="text-2xl font-bold text-gray-900">
          {id ? 'Edit Page' : 'Create New Page'}
        </h2>
      </div>

      {/* Page Details */}
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Enter page title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Slug</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary-500 focus:border-primary-500 font-mono"
            placeholder="page-slug"
          />
          <p className="text-xs text-gray-500 mt-1">URL-friendly identifier</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary-500 focus:border-primary-500"
            rows="2"
            placeholder="Short description of this page"
          />
        </div>

        <div className="flex items-center">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            <span className="ml-3 text-sm font-medium text-gray-700">Publish page</span>
          </label>
        </div>
      </div>

      {/* Content Editor */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {/* Toolbar */}
        <div className="border-b border-gray-200 px-4 py-2 bg-gray-50 flex flex-wrap gap-2">
          <button
            onClick={() => editor?.commands.toggleBold()}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded"
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor?.commands.toggleItalic()}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded"
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-2" />
          <button
            onClick={addHeaderBlock}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded text-xs font-semibold"
            title="Add Header"
          >
            <Type className="h-4 w-4" />
          </button>
          <button
            onClick={addListBlock}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded text-xs font-semibold"
            title="Add List"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={addNestedListBlock}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded text-xs font-semibold"
            title="Add Nested List"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            onClick={openTableModal}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded text-xs font-semibold"
            title="Add Table"
          >
            <TableIcon className="h-4 w-4" />
          </button>
          <button
            onClick={openEquationModal}
            className="p-2 text-gray-600 hover:bg-gray-200 rounded text-xs font-semibold"
            title="Add Equation"
          >
            <span className="text-lg font-serif italic">∑</span>
          </button>
        </div>

        {/* Editor Area */}
        {!showPreview && editor && (
          <div className="p-4 min-h-[400px]">
            <div
              className="prose max-w-none focus:outline-none"
              ref={editor.element}
            />
          </div>
        )}

        {/* Block Preview */}
        <div className="border-t border-gray-200 bg-gray-50">
          <div className="px-4 py-2 flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-700">Content Blocks ({blocks.length})</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="text-xs px-3 py-1 rounded bg-white border border-gray-300 text-gray-600 hover:bg-gray-100"
              >
                {showPreview ? 'Edit Blocks' : 'Preview'}
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center px-3 py-1 rounded bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-1" />
                {isSaving ? 'Saving...' : 'Save Page'}
              </button>
            </div>
          </div>

          {showPreview && (
            <div className="p-4 min-h-[400px]">
              <BlockRenderer blocks={blocks} />
            </div>
          )}

          {!showPreview && (
            <div className="p-4 min-h-[400px] border-t border-gray-200">
              {blocks.length === 0 ? (
                <div className="text-center text-gray-500 py-12">
                  <Type className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                  <p>No content blocks yet</p>
                  <p className="text-sm">Click the buttons above to add content</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {blocks.map((block, index) => (
                    <div key={index} className="bg-gray-100 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-semibold px-2 py-1 bg-gray-200 rounded capitalize text-gray-700">
                          {block.type}
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => index > 0 && moveBlock(index, index - 1)}
                            disabled={index === 0}
                            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                          >
                            ↑
                          </button>
                          <button
                            onClick={() => index < blocks.length - 1 && moveBlock(index, index + 1)}
                            disabled={index === blocks.length - 1}
                            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                          >
                            ↓
                          </button>
                          <button
                            onClick={() => deleteBlock(index)}
                            className="p-1 text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="prose prose-sm max-w-none">
                        <BlockRenderer blocks={[block]} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table Modal */}
      {showTableModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h3 className="text-lg font-semibold mb-4">Add Table</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Headers (comma separated)</label>
              <input
                type="text"
                value={tableData.headers.join(', ')}
                onChange={(e) => setTableData({ ...tableData, headers: e.target.value.split(',').map(h => h.trim()) })}
                className="w-full border rounded px-3 py-2"
                placeholder="Name, Email, Date"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Rows (one per line, comma separated)</label>
              <textarea
                value={tableData.rows.map(row => row.join(', ')).join('\n')}
                onChange={(e) => setTableData({
                  ...tableData,
                  rows: e.target.value.split('\n').filter(row => row.trim()).map(row => row.split(',').map(c => c.trim()))
                })}
                className="w-full border rounded px-3 py-2 h-32"
                placeholder="John, john@example.com, 2024-01-01"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowTableModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={addTableBlock}
                className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
              >
                Add Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Equation Modal */}
      {showEquationModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h3 className="text-lg font-semibold mb-4">Add Mathematical Equation</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Enter a LaTeX equation (e.g., <code className="bg-gray-100 px-1 rounded">E=mc^2</code>)
              </p>
              <textarea
                value={equation}
                onChange={(e) => setEquation(e.target.value)}
                className="w-full border rounded px-3 py-2 font-mono"
                placeholder="Enter LaTeX equation"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowEquationModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => addEquationBlock(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
              >
                Add Inline Equation
              </button>
              <button
                onClick={() => addEquationBlock(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
              >
                Add Block Equation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageEditor;
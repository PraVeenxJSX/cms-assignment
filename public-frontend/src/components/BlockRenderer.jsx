import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

export const BlockRenderer = ({ blocks = [] }) => {
  // Sort blocks based on order field
  const sortedBlocks = [...blocks].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div className="space-y-6">
      {sortedBlocks.map((block, idx) => {
        switch (block.type) {
          case 'header':
            return (
              <h2 key={`${block.type}-${idx}`} className="text-3xl font-bold tracking-tight text-gray-900">
                {block.data.text || block.data.title}
              </h2>
            );

          case 'paragraph':
            return (
              <div key={`${block.type}-${idx}`} className="prose max-w-none">
                {block.data.html ? (
                  <div dangerouslySetInnerHTML={{ __html: block.data.html }} />
                ) : (
                  <p className="text-base leading-7 text-gray-700">
                    {block.data.text}
                  </p>
                )}
              </div>
            );

          case 'list':
            return (
              <ul key={`${block.type}-${idx}`} className="list-disc pl-6 space-y-2 text-gray-700">
                {block.data.items?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            );

          case 'nested-list':
            return (
              <ul key={`${block.type}-${idx}`} className="list-disc pl-6 space-y-3 text-gray-700">
                {block.data.items?.map((item, index) => (
                  <li key={index}>
                    {item.text}
                    {item.nested && item.nested.length > 0 && (
                      <ul className="list-disc pl-6 mt-1 space-y-1">
                        {item.nested.map((nestedItem, nestedIdx) => (
                          <li key={nestedIdx}>{nestedItem}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            );

          case 'equation':
            const { equation, displayMode = false } = block.data;
            return (
              <div key={`${block.type}-${idx}`} className={`my-4 ${displayMode ? 'p-4 bg-gray-50 rounded-lg overflow-x-auto' : 'inline-block'}`}>
                {displayMode ? (
                  <BlockMath math={equation} />
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <span className="text-sm text-gray-500 font-mono">[Formula]:</span>
                    <InlineMath math={equation} />
                  </span>
                )}
              </div>
            );

          case 'table':
            const { headers, rows } = block.data;
            return (
              <div key={`${block.type}-${idx}`} className="overflow-x-auto my-6 border border-gray-200 rounded-lg shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {headers?.map((header, hIdx) => (
                        <th key={hIdx} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {rows?.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-gray-50">
                        {row?.map((cell, cIdx) => (
                          <td key={cIdx} className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          default:
            return (
              <div key={`${block.type}-${idx}`} className="p-3 bg-yellow-50 text-yellow-800 text-xs rounded border border-yellow-200">
                Unknown content block format: {block.type}
              </div>
            );
        }
      })}
    </div>
  );
};

export default BlockRenderer;
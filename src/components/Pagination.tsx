'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (items: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}) => {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate visible page numbers
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5 rounded-2xl border border-[#E8E2D8] bg-white p-3.5 sm:p-4 shadow-sm mt-4">
      {/* Items count summary */}
      <div className="text-xs text-stone-500 font-medium">
        Showing <span className="font-bold text-stone-900">{startItem}–{endItem}</span> of{' '}
        <span className="font-bold text-stone-900">{totalItems}</span> titles
      </div>

      {/* Page navigation controls */}
      <div className="flex items-center gap-1.5">
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="flex items-center gap-1 rounded-xl border border-[#DCD4C7] bg-[#FAF7F2] px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-[#F0EAE1] hover:text-stone-900 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-xs"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Numbered Page Buttons */}
        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, idx) => {
            if (typeof page === 'string') {
              return (
                <span key={`ellipsis-${idx}`} className="px-2 text-xs text-stone-400 font-bold">
                  ...
                </span>
              );
            }

            const isActive = page === currentPage;
            return (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`h-8 w-8 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'border border-[#E0D7C9] bg-white text-stone-700 hover:bg-[#FAF7F2] hover:border-stone-400'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages || totalPages === 0}
          className="flex items-center gap-1 rounded-xl border border-[#DCD4C7] bg-[#FAF7F2] px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-[#F0EAE1] hover:text-stone-900 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-xs"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Items per page selector */}
      {onItemsPerPageChange && (
        <div className="hidden lg:flex items-center gap-2 text-xs text-stone-500 font-semibold">
          <span>Per page:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="rounded-lg border border-[#DCD4C7] bg-white px-2 py-1 text-xs font-bold text-stone-900 focus:border-amber-500 focus:outline-none shadow-xs"
          >
            <option value={8}>8</option>
            <option value={12}>12</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      )}
    </div>
  );
};

import React from 'react';

interface LoaderProps {
  message?: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="absolute inset-0 flex justify-center items-center bg-gray-800/50 backdrop-blur-sm z-10">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-blue-500"></div>
        <p className="mt-4 text-lg text-white">{message || 'Loading...'}</p>
      </div>
    </div>
  );
};

export default Loader;
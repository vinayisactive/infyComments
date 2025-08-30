import React, { useState, useEffect } from 'react';

const NodeForm = ({ initialName = '', onSubmit, onCancel, submitText = 'Create' }) => {
  const [nodeName, setNodeName] = useState(initialName);

  useEffect(() => {
    setNodeName(initialName);
  }, [initialName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (nodeName.trim()) {
      onSubmit(nodeName);
      setNodeName('');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        type="text"
        autoFocus
        value={nodeName}
        onChange={(e) => setNodeName(e.target.value)}
        placeholder="Comment here quicky..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
      />
      <div className="flex justify-end gap-3 mt-5">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-white border border-gray-300 rounded-2xl text-black hover:bg-gray-50 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-3 bg-black text-white rounded-2xl hover:bg-gray-800 transition-colors cursor-pointer"
        >
          {submitText}
        </button>
      </div>
    </form>
  );
};

export default NodeForm;
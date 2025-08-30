import React, { useState, useEffect, useCallback } from 'react';
import {
  getRootNodes,
  getSubNodes,
  createNode,
  updateNode, 
  deleteNode,
} from './api-fns/apis-with-axios';
import Modal from './components/modal';
import NodeForm from './components/node-form';
import NodeTree from './components/node-tree';

const updateNodesWithSubNodes = (nodes, nodeId, subNodes) => {
  return nodes.map(node => {
    if (node.id === nodeId) {
      return { ...node, subNodes: subNodes };
    }
    if (node.subNodes) {
      return { ...node, subNodes: updateNodesWithSubNodes(node.subNodes, nodeId, subNodes) };
    }
    return node;
  });
};


const App = () => {
  const [nodes, setNodes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  const [loadingNodeId, setLoadingNodeId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [currentNode, setCurrentNode] = useState(null);


  const fetchRoot = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getRootNodes();
      setNodes(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Failed to fetch root nodes:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoot();
  }, [fetchRoot]);
  

  const handleToggleNode = async (node) => {
    const newExpandedNodes = new Set(expandedNodes);

    if (newExpandedNodes.has(node.id)) {
      newExpandedNodes.delete(node.id); 
      setExpandedNodes(newExpandedNodes);
    } else {
      newExpandedNodes.add(node.id);
      if (!node.subNodes && node._count?.subNodes > 0) {
        setLoadingNodeId(node.id);
        try {
          const response = await getSubNodes(node.id);
          const fetchedSubNodes = response.data.data || [];
          const updatedNodes = updateNodesWithSubNodes(nodes, node.id, fetchedSubNodes);
          setNodes(updatedNodes);

        } catch (error) {
          console.error('Failed to fetch sub-nodes:', error);
          newExpandedNodes.delete(node.id);
        } finally {
          setLoadingNodeId(null);
        }
      }
      setExpandedNodes(newExpandedNodes);
    }
  };
  
  const openModal = (mode, node = null) => {
    setModalMode(mode);
    setCurrentNode(node);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentNode(null);
  };

  const handleFormSubmit = async (nodeName) => {
    try {
      const parentNode = currentNode;
      
      if (modalMode === 'create') {
        const parentNodeId = parentNode ? parentNode.id : null;
        await createNode({ nodeName, parentNodeId });
      } else if (modalMode === 'edit' && parentNode) {
        await updateNode(parentNode.id, { nodeName });
      }
      
      closeModal();

      if (!parentNode) {
        await fetchRoot();
      } else {
        const response = await getSubNodes(parentNode.id);
        const fetchedSubNodes = response.data.data || [];
        const updatedNodes = updateNodesWithSubNodes(nodes, parentNode.id, fetchedSubNodes);
        setNodes(updatedNodes);
        // await fetchRoot();
        const newExpanded = new Set(expandedNodes).add(parentNode.id);
        setExpandedNodes(newExpanded);
      }
      
    } catch (error) {
      console.error('Failed to save comment:', error);
    }
  };
  
  const handleDelete = async (nodeId, parentNodeId) => {
      try {
        await deleteNode(nodeId);
        if (!parentNodeId) {
          await fetchRoot();
        } else {
            const response = await getSubNodes(parentNodeId);
            const subNodes = response.data.data || [];
            const updatedNodes = updateNodesWithSubNodes(nodes, parentNodeId, subNodes);
            setNodes(updatedNodes);
        }

      } catch (error) {
        console.error('Failed to delete comment:', error);
      }
  };

  const handleAddSubNode = (parentNode) => {
    openModal('create', parentNode);
  };

  return (
    <div className="bg-gray-50 min-h-screen text-gray-800 font-[geist]">
      <div className="container mx-auto max-w-3xl p-4 sm:p-8">
        <header className="flex justify-between items-center mb-6 pb-4">
          <h1 className="text-2xl font-bold">Woho, Infinite comment!</h1>
          <button
            onClick={() => openModal('create', null)} 
            className="flex items-center gap-2 px-4 py-3 bg-black text-white rounded-2xl hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <span>Comment!</span> 
          </button>
        </header>

        <main>
          {isLoading ? (
            <p className="text-center text-gray-500">Ahh too many comments or maybe no comments, wait loading...</p>
          ) : nodes.length > 0 ? (
            <NodeTree
              nodes={nodes}
              onToggle={handleToggleNode}
              onAddSubNode={handleAddSubNode}
              onEdit={(node) => openModal('edit', node)}
              onDelete={handleDelete}
              expandedNodes={expandedNodes}
              loadingNodeId={loadingNodeId}
            />
          ) : (
            <div className="text-center py-10 border rounded-lg">
                <p className='text-xl'>Press Comment button to add your thought.</p>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={modalMode === 'create' ? `Comment under ${currentNode?.name || 'Something'}` : `Edit '${currentNode?.name}'`}
      >
        <NodeForm
          initialName={modalMode === 'edit' ? currentNode?.name : ''}
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
          submitText={modalMode === 'create' ? 'Create' : 'Save Changes'}
        />
      </Modal>
    </div>
  );
};

export default App;
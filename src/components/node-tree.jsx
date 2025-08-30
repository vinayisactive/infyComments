import { Folder, File, Trash2, Edit, ChevronRight, Loader2, FolderPlus, MessagesSquare, MessageSquare } from 'lucide-react';

const NodeTree = ({nodes, onToggle, onEdit, onDelete, onAddSubNode, expandedNodes, loadingNodeId, level = 0}) => {
  return (
    <div className="space-y-2" style={{ marginLeft: `${level * 24}px` }}>
      {nodes.map((node) => {
        const isExpanded = expandedNodes.has(node.id);
        const hasChildren = node._count?.subNodes > 0;
        
        return (
          <div key={node.id}>
            <div className="bg-white border border-gray-200 rounded-lg px-5 py-3 flex items-center justify-between hover:bg-amber-100 transition-all group">
              <div className="flex items-center gap-3">
              
               {hasChildren && <button onClick={() => hasChildren && onToggle(node)} className="p-1 rounded-md hover:bg-gray-100 cursor-pointer bg-orange-200">
                  {loadingNodeId === node.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : hasChildren ? (
                    <ChevronRight size={16} className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  ) : (
                    <span className="w-4 h-4 inline-block" />
                  )}
                </button>}

                {hasChildren ? <MessagesSquare size={20} /> : <MessageSquare size={20} />}
                <span className="font-medium">{node.name}</span>
              </div>

              <div className="flex items-center gap-1">
                <button onClick={() => onAddSubNode(node)} className="p-2 text-black rounded-md hover:bg-orange-200 cursor-pointer">
                  <FolderPlus size={16} />
                </button>
                <button onClick={() => onEdit(node)} className="p-2 text-black rounded-md hover:bg-orange-200 cursor-pointer">
                  <Edit size={16} />
                </button>
                <button onClick={() => onDelete(node.id)} className="p-2 text-black rounded-md hover:bg-red-500 cursor-pointer">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            {isExpanded && node.subNodes && (
              <div className="mt-2">
                <NodeTree
                  nodes={node.subNodes}
                  onToggle={onToggle}
                  onAddSubNode={onAddSubNode}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  expandedNodes={expandedNodes}
                  loadingNodeId={loadingNodeId}
                  level={level + 1}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default NodeTree;
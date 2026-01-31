import { useCallback, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  Node, 
  Edge,
  useNodesState,
  useEdgesState,
  Handle,
  Position
} from 'reactflow';
import 'reactflow/dist/style.css';

interface GraphData {
  nodes: Array<{ id: string; label: string; type?: string }>;
  edges: Array<{ id: string; source: string; target: string }>;
}

interface GraphViewProps {
  data: unknown; // typed as unknown coming from DB jsonb
}

// Custom Node Component for better styling
const CustomNode = ({ data }: { data: { label: string } }) => {
  return (
    <div className="px-4 py-3 shadow-lg rounded-xl bg-card border-2 border-primary/20 min-w-[150px] text-center backdrop-blur-sm">
      <Handle type="target" position={Position.Top} className="!bg-primary !w-3 !h-3" />
      <div className="font-semibold text-foreground text-sm">{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-primary !w-3 !h-3" />
    </div>
  );
};

const nodeTypes = {
  default: CustomNode,
  topic: CustomNode, // mapping topic to same style
};

export function GraphView({ data }: GraphViewProps) {
  const graphData = data as GraphData;

  // Initialize nodes with positions (simple layout for MVP, could use dagre for auto-layout)
  const initialNodes: Node[] = useMemo(() => {
    if (!graphData?.nodes) return [];
    
    // Simple circular layout algorithm
    const centerX = 400;
    const centerY = 300;
    const radius = 200;
    const count = graphData.nodes.length;
    
    return graphData.nodes.map((node, index) => {
      // First node is center
      if (index === 0) {
        return {
          id: node.id,
          type: 'default',
          position: { x: centerX - 75, y: centerY - 25 }, // centered roughly
          data: { label: node.label },
        };
      }
      
      const angle = ((index - 1) / (count - 1)) * 2 * Math.PI;
      return {
        id: node.id,
        type: 'default',
        position: {
          x: centerX + radius * Math.cos(angle) - 75,
          y: centerY + radius * Math.sin(angle) - 25,
        },
        data: { label: node.label },
      };
    });
  }, [graphData]);

  const initialEdges: Edge[] = useMemo(() => {
    if (!graphData?.edges) return [];
    return graphData.edges.map(edge => ({
      ...edge,
      animated: true,
      style: { stroke: 'hsl(var(--primary))' },
    }));
  }, [graphData]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  if (!graphData?.nodes?.length) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-secondary/20 rounded-xl border border-dashed border-white/10 text-muted-foreground">
        No graph data available
      </div>
    );
  }

  return (
    <div className="h-[500px] w-full bg-secondary/10 rounded-xl border border-white/5 overflow-hidden relative">
      <div className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur px-3 py-1 rounded text-xs text-white/50 font-mono pointer-events-none">
        INTERACTIVE MODE
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        className="bg-transparent"
      >
        <Background color="#64748b" gap={24} size={1} className="opacity-10" />
        <Controls className="!bg-card !border-white/10 !shadow-xl [&>button]:!fill-white/70 [&>button:hover]:!bg-white/10" />
      </ReactFlow>
    </div>
  );
}

import { Background, Controls, ReactFlow } from '@xyflow/react';
import type { Edge, Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

/** Recibe posiciones y aristas; no calcula precedencias, rutas ni tiempos. */
export function PertDiagram({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  return (
    <div style={{ height: 400 }}>
      <ReactFlow nodes={nodes} edges={edges} fitView nodesConnectable={false}>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}

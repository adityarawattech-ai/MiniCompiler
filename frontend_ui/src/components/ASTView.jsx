import React, { useEffect, useMemo, useRef, useState } from 'react';
import Tree from 'react-d3-tree';
import './ASTView.css';

const ASTView = ({ ast }) => {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.8);

  const formatAST = (node) => {
    if (!node || node === 'null') return null;
    return {
      name: `${node.value}\n(${node.type}, ${node.dataType})`,
      children: [formatAST(node.left), formatAST(node.right)].filter(Boolean)
    };
  };

  const treeData = useMemo(() => (ast ? formatAST(ast) : null), [ast]);

  const updateDimensions = () => {
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      setDimensions({ width: Math.max(width, 600), height: Math.max(height, 480) });
      setTranslate({ x: width / 2, y: height / 4 });
    }
  };

  useEffect(() => {
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (treeData && containerRef.current) {
      updateDimensions();
    }
  }, [treeData]);

  const onUpdate = ({ zoom: newZoom, translate: newTranslate }) => {
    if (typeof newZoom === 'number') setZoom(newZoom);
    if (newTranslate && typeof newTranslate.x === 'number' && typeof newTranslate.y === 'number') {
      setTranslate(newTranslate);
    }
  };

  return (
    <div className="ast-view" ref={containerRef}>
      {treeData ? (
        <div className="ast-tree-wrapper">
          <Tree
            data={treeData}
            orientation="vertical"
            translate={translate}
            zoom={zoom}
            zoomable={true}
            draggable={true}
            scaleExtent={{ min: 0.3, max: 2.5 }}
            nodeSize={{ x: 180, y: 100 }}
            separation={{ siblings: 0.95, nonSiblings: 1.3 }}
            dimensions={dimensions}
            onUpdate={onUpdate}
          />
        </div>
      ) : (
        <div className="ast-empty">No AST available</div>
      )}
    </div>
  );
};

export default ASTView;
/**
 * GraphVisualiser - SVG-based interactive graph renderer for educational SNA website
 * Global constructor, loaded via <script> tag (NOT ES module)
 */

// Global utility function for value mapping
function mapValuesToRange(values, minOut, maxOut) {
  const nums = Object.values(values);
  if (nums.length === 0) return {};

  const min = Math.min(...nums);
  const max = Math.max(...nums);

  // If all values are equal, return midpoint
  if (min === max) {
    const mid = (minOut + maxOut) / 2;
    const result = {};
    for (const key in values) {
      result[key] = mid;
    }
    return result;
  }

  // Linear mapping from [min, max] to [minOut, maxOut]
  const result = {};
  for (const key in values) {
    result[key] = minOut + (values[key] - min) * (maxOut - min) / (max - min);
  }
  return result;
}

function GraphVisualiser(containerId, options) {
  // Store instance properties
  this.containerId = containerId;
  this.container = document.getElementById(containerId);
  if (!this.container) {
    throw new Error('Container element not found: ' + containerId);
  }

  // Options with defaults
  this.options = {
    width: options?.width || this.container.clientWidth || 600,
    height: options?.height || 400,
    nodeRadius: options?.nodeRadius || 22,
    onNodeClick: options?.onNodeClick || null,
    onNodeHover: options?.onNodeHover || null,
    directed: options?.directed || false,
    showLabels: options?.showLabels !== false
  };

  // Internal state
  this.graph = null;
  this.nodePositions = {}; // {nodeId: {x, y}}
  this.nodeSizes = {}; // {nodeId: radius}
  this.nodeColors = {}; // {nodeId: color}
  this.dragging = null; // {nodeId, offsetX, offsetY}

  // Create SVG
  this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  this.svg.setAttribute('class', 'graph-svg');
  this.svg.setAttribute('width', this.options.width);
  this.svg.setAttribute('height', this.options.height);
  this.svg.setAttribute('viewBox', `0 0 ${this.options.width} ${this.options.height}`);

  // Create defs for arrowheads
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

  // Regular arrowhead
  const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
  marker.setAttribute('id', `arrowhead-${containerId}`);
  marker.setAttribute('markerWidth', '10');
  marker.setAttribute('markerHeight', '10');
  marker.setAttribute('refX', '9');
  marker.setAttribute('refY', '3');
  marker.setAttribute('orient', 'auto');
  const arrowPath = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  arrowPath.setAttribute('points', '0 0, 10 3, 0 6');
  arrowPath.setAttribute('fill', '#bbb');
  marker.appendChild(arrowPath);
  defs.appendChild(marker);

  // Highlighted arrowhead
  const markerHighlight = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
  markerHighlight.setAttribute('id', `arrowhead-highlighted-${containerId}`);
  markerHighlight.setAttribute('markerWidth', '10');
  markerHighlight.setAttribute('markerHeight', '10');
  markerHighlight.setAttribute('refX', '9');
  markerHighlight.setAttribute('refY', '3');
  markerHighlight.setAttribute('orient', 'auto');
  const arrowPathHighlight = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  arrowPathHighlight.setAttribute('points', '0 0, 10 3, 0 6');
  arrowPathHighlight.setAttribute('fill', '#4361ee');
  markerHighlight.appendChild(arrowPathHighlight);
  defs.appendChild(markerHighlight);

  // Path arrowhead
  const markerPath = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
  markerPath.setAttribute('id', `arrowhead-path-${containerId}`);
  markerPath.setAttribute('markerWidth', '10');
  markerPath.setAttribute('markerHeight', '10');
  markerPath.setAttribute('refX', '9');
  markerPath.setAttribute('refY', '3');
  markerPath.setAttribute('orient', 'auto');
  const arrowPathMarker = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  arrowPathMarker.setAttribute('points', '0 0, 10 3, 0 6');
  arrowPathMarker.setAttribute('fill', '#f72585');
  markerPath.appendChild(arrowPathMarker);
  defs.appendChild(markerPath);

  this.svg.appendChild(defs);

  // Create groups for edges and nodes
  this.edgesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  this.edgesGroup.setAttribute('class', 'edges-group');
  this.svg.appendChild(this.edgesGroup);

  this.nodesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  this.nodesGroup.setAttribute('class', 'nodes-group');
  this.svg.appendChild(this.nodesGroup);

  // Append SVG to container
  this.container.appendChild(this.svg);

  // Bind event handlers
  this._bindEvents();
}

// Set graph data and initialize positions
GraphVisualiser.prototype.setGraph = function(graph) {
  this.graph = graph;
  this.nodePositions = {};
  this.nodeSizes = {};
  this.nodeColors = {};

  // Initialize positions
  if (graph.nodes && graph.nodes.length > 0) {
    const hasPositions = graph.nodes.every(n =>
      typeof n.x === 'number' && typeof n.y === 'number'
    );

    if (hasPositions) {
      // Use provided positions
      graph.nodes.forEach(node => {
        this.nodePositions[node.id] = { x: node.x, y: node.y };
      });
    } else {
      // Circular layout
      this._circularLayout();
    }

    // Initialize default sizes
    graph.nodes.forEach(node => {
      this.nodeSizes[node.id] = this.options.nodeRadius;
    });
  }
};

// Circular layout for nodes without positions
GraphVisualiser.prototype._circularLayout = function() {
  const nodes = this.graph.nodes;
  const centerX = this.options.width / 2;
  const centerY = this.options.height / 2;
  const radius = Math.min(this.options.width, this.options.height) * 0.35;

  nodes.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    this.nodePositions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  });
};

// Full render: clear and redraw everything
GraphVisualiser.prototype.render = function() {
  if (!this.graph) return;

  // Clear existing content
  this.edgesGroup.innerHTML = '';
  this.nodesGroup.innerHTML = '';

  const isDirected = this.options.directed || this.graph.directed;

  // Render edges
  if (this.graph.edges) {
    this.graph.edges.forEach(edge => {
      this._renderEdge(edge, isDirected);
    });
  }

  // Render nodes
  if (this.graph.nodes) {
    this.graph.nodes.forEach(node => {
      this._renderNode(node);
    });
  }
};

// Render a single edge
GraphVisualiser.prototype._renderEdge = function(edge, isDirected) {
  const sourcePos = this.nodePositions[edge.source];
  const targetPos = this.nodePositions[edge.target];

  if (!sourcePos || !targetPos) return;

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('class', isDirected ? 'graph-edge directed' : 'graph-edge');
  line.setAttribute('data-source', edge.source);
  line.setAttribute('data-target', edge.target);

  // Calculate edge endpoints
  let x1 = sourcePos.x;
  let y1 = sourcePos.y;
  let x2 = targetPos.x;
  let y2 = targetPos.y;

  // For directed graphs, shorten line to target node radius
  if (isDirected) {
    const targetRadius = this.nodeSizes[edge.target] || this.options.nodeRadius;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 0) {
      x2 = x2 - (dx / len) * targetRadius;
      y2 = y2 - (dy / len) * targetRadius;
    }
    line.setAttribute('marker-end', `url(#arrowhead-${this.containerId})`);
  }

  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);

  this.edgesGroup.appendChild(line);
};

// Render a single node
GraphVisualiser.prototype._renderNode = function(node) {
  const pos = this.nodePositions[node.id];
  if (!pos) return;

  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('class', 'graph-node-group');
  group.setAttribute('data-id', node.id);
  group.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);

  // Circle
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('class', 'graph-node');
  const radius = this.nodeSizes[node.id] || this.options.nodeRadius;
  circle.setAttribute('r', radius);

  if (this.nodeColors[node.id]) {
    circle.setAttribute('fill', this.nodeColors[node.id]);
  }

  group.appendChild(circle);

  // Label
  if (this.options.showLabels) {
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('class', 'graph-label');
    text.textContent = node.label || node.id;
    group.appendChild(text);
  }

  this.nodesGroup.appendChild(group);
};

// Update edge positions for a moved node
GraphVisualiser.prototype._updateEdgesForNode = function(nodeId) {
  const isDirected = this.options.directed || this.graph.directed;
  const pos = this.nodePositions[nodeId];

  // Update all edges connected to this node
  const lines = this.edgesGroup.querySelectorAll('line');
  lines.forEach(line => {
    const source = line.getAttribute('data-source');
    const target = line.getAttribute('data-target');

    if (source === nodeId) {
      line.setAttribute('x1', pos.x);
      line.setAttribute('y1', pos.y);

      // Recalculate target endpoint if directed
      if (isDirected) {
        const targetPos = this.nodePositions[target];
        const targetRadius = this.nodeSizes[target] || this.options.nodeRadius;
        const dx = targetPos.x - pos.x;
        const dy = targetPos.y - pos.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 0) {
          line.setAttribute('x2', targetPos.x - (dx / len) * targetRadius);
          line.setAttribute('y2', targetPos.y - (dy / len) * targetRadius);
        }
      }
    }

    if (target === nodeId) {
      // Recalculate endpoint if directed
      if (isDirected) {
        const sourcePos = this.nodePositions[source];
        const targetRadius = this.nodeSizes[nodeId] || this.options.nodeRadius;
        const dx = pos.x - sourcePos.x;
        const dy = pos.y - sourcePos.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 0) {
          line.setAttribute('x2', pos.x - (dx / len) * targetRadius);
          line.setAttribute('y2', pos.y - (dy / len) * targetRadius);
        }
      } else {
        line.setAttribute('x2', pos.x);
        line.setAttribute('y2', pos.y);
      }
    }
  });
};

// Highlight specific nodes
GraphVisualiser.prototype.highlightNodes = function(nodeIds, className) {
  className = className || 'highlighted';
  const nodeIdSet = new Set(nodeIds);

  const nodeGroups = this.nodesGroup.querySelectorAll('.graph-node-group');
  nodeGroups.forEach(group => {
    const id = group.getAttribute('data-id');
    const circle = group.querySelector('.graph-node');
    if (nodeIdSet.has(id)) {
      circle.classList.add(className);
    }
  });
};

// Highlight specific edges
GraphVisualiser.prototype.highlightEdges = function(edges, className) {
  className = className || 'highlighted';

  edges.forEach(edge => {
    const lines = this.edgesGroup.querySelectorAll('line');
    lines.forEach(line => {
      const source = line.getAttribute('data-source');
      const target = line.getAttribute('data-target');

      if ((source === edge.source && target === edge.target) ||
          (!this.graph.directed && source === edge.target && target === edge.source)) {
        line.classList.add(className);

        // Update marker for highlighted edges
        if (className === 'highlighted' && line.classList.contains('directed')) {
          line.setAttribute('marker-end', `url(#arrowhead-highlighted-${this.containerId})`);
        }
      }
    });
  });
};

// Highlight path (nodes and edges)
GraphVisualiser.prototype.highlightPath = function(pathNodeIds) {
  if (!pathNodeIds || pathNodeIds.length === 0) return;

  // Highlight nodes
  this.highlightNodes(pathNodeIds, 'highlighted');

  // Highlight edges between consecutive nodes
  const pathEdges = [];
  for (let i = 0; i < pathNodeIds.length - 1; i++) {
    pathEdges.push({
      source: pathNodeIds[i],
      target: pathNodeIds[i + 1]
    });
  }

  // Add path-edge class
  pathEdges.forEach(edge => {
    const lines = this.edgesGroup.querySelectorAll('line');
    lines.forEach(line => {
      const source = line.getAttribute('data-source');
      const target = line.getAttribute('data-target');

      if ((source === edge.source && target === edge.target) ||
          (!this.graph.directed && source === edge.target && target === edge.source)) {
        line.classList.add('path-edge');

        // Update marker for path edges
        if (line.classList.contains('directed')) {
          line.setAttribute('marker-end', `url(#arrowhead-path-${this.containerId})`);
        }
      }
    });
  });
};

// Clear all highlights
GraphVisualiser.prototype.clearHighlights = function() {
  // Clear node highlights (but not selected)
  const circles = this.nodesGroup.querySelectorAll('.graph-node');
  circles.forEach(circle => {
    circle.classList.remove('highlighted', 'neighbor');
  });

  // Clear edge highlights
  const lines = this.edgesGroup.querySelectorAll('line');
  lines.forEach(line => {
    line.classList.remove('highlighted', 'path-edge');

    // Reset marker to default for directed edges
    if (line.classList.contains('directed')) {
      line.setAttribute('marker-end', `url(#arrowhead-${this.containerId})`);
    }
  });
};

// Set node sizes
GraphVisualiser.prototype.setNodeSizes = function(sizeMap) {
  // Check if values are raw scores that need mapping
  const values = Object.values(sizeMap);
  const needsMapping = values.some(v => v < 5 || v > 50);

  let finalSizes = sizeMap;
  if (needsMapping) {
    finalSizes = mapValuesToRange(sizeMap, 12, 40);
  }

  // Update internal state
  for (const nodeId in finalSizes) {
    this.nodeSizes[nodeId] = finalSizes[nodeId];
  }

  // Update rendered circles
  const nodeGroups = this.nodesGroup.querySelectorAll('.graph-node-group');
  nodeGroups.forEach(group => {
    const id = group.getAttribute('data-id');
    if (finalSizes[id] !== undefined) {
      const circle = group.querySelector('.graph-node');
      circle.setAttribute('r', finalSizes[id]);

      // Update connected edges if directed
      this._updateEdgesForNode(id);
    }
  });
};

// Set node colors
GraphVisualiser.prototype.setNodeColors = function(colorMap) {
  for (const nodeId in colorMap) {
    this.nodeColors[nodeId] = colorMap[nodeId];
  }

  // Update rendered circles
  const nodeGroups = this.nodesGroup.querySelectorAll('.graph-node-group');
  nodeGroups.forEach(group => {
    const id = group.getAttribute('data-id');
    if (colorMap[id] !== undefined) {
      const circle = group.querySelector('.graph-node');
      circle.setAttribute('fill', colorMap[id]);
    }
  });
};

// Set selected node
GraphVisualiser.prototype.setSelectedNode = function(nodeId) {
  // Clear previous selection
  this.clearSelection();

  // Add selected class
  const nodeGroups = this.nodesGroup.querySelectorAll('.graph-node-group');
  nodeGroups.forEach(group => {
    const id = group.getAttribute('data-id');
    if (id === nodeId) {
      const circle = group.querySelector('.graph-node');
      circle.classList.add('selected');
    }
  });
};

// Clear selection
GraphVisualiser.prototype.clearSelection = function() {
  const circles = this.nodesGroup.querySelectorAll('.graph-node');
  circles.forEach(circle => {
    circle.classList.remove('selected');
  });
};

// Destroy the visualiser
GraphVisualiser.prototype.destroy = function() {
  this._unbindEvents();
  if (this.svg && this.svg.parentNode) {
    this.svg.parentNode.removeChild(this.svg);
  }
};


// Unbind event handlers
GraphVisualiser.prototype._unbindEvents = function() {
  if (this._onMouseDown) {
    this.svg.removeEventListener('mousedown', this._onMouseDown);
    this.svg.removeEventListener('mousemove', this._onMouseMove);
    this.svg.removeEventListener('mouseup', this._onMouseUp);
    this.svg.removeEventListener('click', this._onClick);
  }
  if (this._onNodeHoverIn) {
    this.svg.removeEventListener('mouseover', this._onNodeHoverIn);
    this.svg.removeEventListener('mouseout', this._onNodeHoverOut);
  }
};

// Get SVG coordinates from mouse event
GraphVisualiser.prototype._getSVGCoordinates = function(event) {
  const CTM = this.svg.getScreenCTM();
  return {
    x: (event.clientX - CTM.e) / CTM.a,
    y: (event.clientY - CTM.f) / CTM.d
  };
};

// Mouse down handler - start drag
GraphVisualiser.prototype._handleMouseDown = function(event) {
  const nodeGroup = event.target.closest('.graph-node-group');
  if (!nodeGroup) return;

  const nodeId = nodeGroup.getAttribute('data-id');
  const coords = this._getSVGCoordinates(event);
  const pos = this.nodePositions[nodeId];

  this.dragging = {
    nodeId: nodeId,
    offsetX: coords.x - pos.x,
    offsetY: coords.y - pos.y
  };

  event.preventDefault();
};

// Mouse move handler - update drag
GraphVisualiser.prototype._handleMouseMove = function(event) {
  if (!this.dragging) return;

  const coords = this._getSVGCoordinates(event);
  const newX = coords.x - this.dragging.offsetX;
  const newY = coords.y - this.dragging.offsetY;

  // Update position
  this.nodePositions[this.dragging.nodeId] = { x: newX, y: newY };

  // Update node transform
  const nodeGroup = this.nodesGroup.querySelector(`[data-id="${this.dragging.nodeId}"]`);
  if (nodeGroup) {
    nodeGroup.setAttribute('transform', `translate(${newX}, ${newY})`);
  }

  // Update connected edges
  this._updateEdgesForNode(this.dragging.nodeId);

  event.preventDefault();
};

// Mouse up handler - end drag
GraphVisualiser.prototype._handleMouseUp = function(event) {
  this.dragging = null;
};

// Click handler
GraphVisualiser.prototype._handleClick = function(event) {
  const nodeGroup = event.target.closest('.graph-node-group');
  if (!nodeGroup) return;

  const nodeId = nodeGroup.getAttribute('data-id');

  if (this.options.onNodeClick) {
    this.options.onNodeClick(nodeId);
  }
};

// Hover handler
GraphVisualiser.prototype._handleHover = function(event, nodeId) {
  const nodeGroup = this.nodesGroup.querySelector(`[data-id="${nodeId}"]`);
  if (nodeGroup) {
    const circle = nodeGroup.querySelector('.graph-node');
    circle.classList.add('hovered');
  }

  if (this.options.onNodeHover) {
    this.options.onNodeHover(nodeId);
  }
};

// Hover out handler
GraphVisualiser.prototype._handleHoverOut = function(event, nodeId) {
  const nodeGroup = this.nodesGroup.querySelector(`[data-id="${nodeId}"]`);
  if (nodeGroup) {
    const circle = nodeGroup.querySelector('.graph-node');
    circle.classList.remove('hovered');
  }

  if (this.options.onNodeHover) {
    this.options.onNodeHover(null);
  }
};

// Add hover listeners using event delegation
GraphVisualiser.prototype._bindEvents = function() {
  this._onMouseDown = this._handleMouseDown.bind(this);
  this._onMouseMove = this._handleMouseMove.bind(this);
  this._onMouseUp = this._handleMouseUp.bind(this);
  this._onClick = this._handleClick.bind(this);

  const self = this;
  this._onNodeHoverIn = function(event) {
    const nodeGroup = event.target.closest('.graph-node-group');
    if (nodeGroup) {
      const nodeId = nodeGroup.getAttribute('data-id');
      self._handleHover(event, nodeId);
    }
  };

  this._onNodeHoverOut = function(event) {
    const nodeGroup = event.target.closest('.graph-node-group');
    if (nodeGroup) {
      const nodeId = nodeGroup.getAttribute('data-id');
      self._handleHoverOut(event, nodeId);
    }
  };

  this.svg.addEventListener('mousedown', this._onMouseDown);
  this.svg.addEventListener('mousemove', this._onMouseMove);
  this.svg.addEventListener('mouseup', this._onMouseUp);
  this.svg.addEventListener('click', this._onClick);

  // Hover on node groups
  this.svg.addEventListener('mouseover', this._onNodeHoverIn);
  this.svg.addEventListener('mouseout', this._onNodeHoverOut);

  // Prevent text selection during drag
  this.svg.addEventListener('selectstart', function(e) {
    e.preventDefault();
  });
};

// Graph utilities for Social Network Analysis
// All functions are global (no ES modules)

// Graph preset configurations
var GraphPresets = {
  star: function() {
    var centerX = 300;
    var centerY = 200;
    var radius = 120;
    var nodes = [
      {id: 'Center', label: 'Center', x: centerX, y: centerY}
    ];
    var labels = ['A', 'B', 'C', 'D', 'E'];
    var edges = [];

    for (var i = 0; i < labels.length; i++) {
      var angle = (i * 2 * Math.PI) / labels.length;
      nodes.push({
        id: labels[i],
        label: labels[i],
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      });
      edges.push({source: 'Center', target: labels[i], weight: 1});
    }

    return {nodes: nodes, edges: edges, directed: false};
  },

  chain: function() {
    var labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    var nodes = [];
    var edges = [];
    var startX = 100;
    var spacing = 100;
    var y = 200;

    for (var i = 0; i < labels.length; i++) {
      nodes.push({
        id: labels[i],
        label: labels[i],
        x: startX + i * spacing,
        y: y
      });
      if (i < labels.length - 1) {
        edges.push({source: labels[i], target: labels[i + 1], weight: 1});
      }
    }

    return {nodes: nodes, edges: edges, directed: false};
  },

  bridge: function() {
    var nodes = [];
    var edges = [];

    // Community 1: A, B, C, D (fully connected)
    var comm1 = ['A', 'B', 'C', 'D'];
    var comm1X = 150;
    var comm1Y = 200;
    var radius1 = 60;

    for (var i = 0; i < comm1.length; i++) {
      var angle = (i * 2 * Math.PI) / comm1.length;
      nodes.push({
        id: comm1[i],
        label: comm1[i],
        x: comm1X + radius1 * Math.cos(angle),
        y: comm1Y + radius1 * Math.sin(angle)
      });
    }

    // Full connections in community 1
    for (var i = 0; i < comm1.length; i++) {
      for (var j = i + 1; j < comm1.length; j++) {
        edges.push({source: comm1[i], target: comm1[j], weight: 1});
      }
    }

    // Community 2: E, F, G, H (fully connected)
    var comm2 = ['E', 'F', 'G', 'H'];
    var comm2X = 450;
    var comm2Y = 200;
    var radius2 = 60;

    for (var i = 0; i < comm2.length; i++) {
      var angle = (i * 2 * Math.PI) / comm2.length;
      nodes.push({
        id: comm2[i],
        label: comm2[i],
        x: comm2X + radius2 * Math.cos(angle),
        y: comm2Y + radius2 * Math.sin(angle)
      });
    }

    // Full connections in community 2
    for (var i = 0; i < comm2.length; i++) {
      for (var j = i + 1; j < comm2.length; j++) {
        edges.push({source: comm2[i], target: comm2[j], weight: 1});
      }
    }

    // Bridge edge D-E
    edges.push({source: 'D', target: 'E', weight: 1});

    return {nodes: nodes, edges: edges, directed: false};
  },

  directedFollower: function() {
    var names = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank'];
    var nodes = [];
    var centerX = 300;
    var centerY = 200;
    var radius = 120;

    for (var i = 0; i < names.length; i++) {
      var angle = (i * 2 * Math.PI) / names.length;
      nodes.push({
        id: names[i],
        label: names[i],
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      });
    }

    var edges = [
      {source: 'Alice', target: 'Bob', weight: 1},
      {source: 'Alice', target: 'Carol', weight: 1},
      {source: 'Bob', target: 'Dave', weight: 1},
      {source: 'Carol', target: 'Dave', weight: 1},
      {source: 'Dave', target: 'Eve', weight: 1},
      {source: 'Eve', target: 'Alice', weight: 1},
      {source: 'Frank', target: 'Alice', weight: 1}
    ];

    return {nodes: nodes, edges: edges, directed: true};
  },

  webLink: function() {
    var pages = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
    var nodes = [];
    var centerX = 300;
    var centerY = 200;
    var radius = 120;

    for (var i = 0; i < pages.length; i++) {
      var angle = (i * 2 * Math.PI) / pages.length;
      nodes.push({
        id: pages[i],
        label: pages[i],
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      });
    }

    var edges = [
      {source: 'P1', target: 'P2', weight: 1},
      {source: 'P1', target: 'P3', weight: 1},
      {source: 'P2', target: 'P4', weight: 1},
      {source: 'P3', target: 'P4', weight: 1},
      {source: 'P3', target: 'P5', weight: 1},
      {source: 'P4', target: 'P5', weight: 1},
      {source: 'P5', target: 'P1', weight: 1},
      {source: 'P6', target: 'P1', weight: 1},
      {source: 'P6', target: 'P2', weight: 1}
    ];

    return {nodes: nodes, edges: edges, directed: true};
  },

  threeCommunity: function() {
    var nodes = [];
    var edges = [];

    // Community 1: nodes 1, 2, 3 (triangle)
    var comm1Ids = ['1', '2', '3'];
    var comm1X = 150;
    var comm1Y = 200;
    var radius = 50;

    for (var i = 0; i < comm1Ids.length; i++) {
      var angle = (i * 2 * Math.PI) / comm1Ids.length - Math.PI / 2;
      nodes.push({
        id: comm1Ids[i],
        label: comm1Ids[i],
        x: comm1X + radius * Math.cos(angle),
        y: comm1Y + radius * Math.sin(angle)
      });
    }
    edges.push({source: '1', target: '2', weight: 1});
    edges.push({source: '2', target: '3', weight: 1});
    edges.push({source: '3', target: '1', weight: 1});

    // Community 2: nodes 4, 5, 6, 7 (4-clique)
    var comm2Ids = ['4', '5', '6', '7'];
    var comm2X = 300;
    var comm2Y = 200;

    for (var i = 0; i < comm2Ids.length; i++) {
      var angle = (i * 2 * Math.PI) / comm2Ids.length;
      nodes.push({
        id: comm2Ids[i],
        label: comm2Ids[i],
        x: comm2X + radius * Math.cos(angle),
        y: comm2Y + radius * Math.sin(angle)
      });
    }
    for (var i = 0; i < comm2Ids.length; i++) {
      for (var j = i + 1; j < comm2Ids.length; j++) {
        edges.push({source: comm2Ids[i], target: comm2Ids[j], weight: 1});
      }
    }

    // Community 3: nodes 8, 9, 10 (triangle)
    var comm3Ids = ['8', '9', '10'];
    var comm3X = 450;
    var comm3Y = 200;

    for (var i = 0; i < comm3Ids.length; i++) {
      var angle = (i * 2 * Math.PI) / comm3Ids.length - Math.PI / 2;
      nodes.push({
        id: comm3Ids[i],
        label: comm3Ids[i],
        x: comm3X + radius * Math.cos(angle),
        y: comm3Y + radius * Math.sin(angle)
      });
    }
    edges.push({source: '8', target: '9', weight: 1});
    edges.push({source: '9', target: '10', weight: 1});
    edges.push({source: '10', target: '8', weight: 1});

    // Inter-community edges
    edges.push({source: '3', target: '4', weight: 1});
    edges.push({source: '7', target: '8', weight: 1});

    return {nodes: nodes, edges: edges, directed: false};
  },

  basicDemo: function() {
    var labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    var positions = [
      {x: 100, y: 150},
      {x: 200, y: 100},
      {x: 200, y: 200},
      {x: 300, y: 150},
      {x: 400, y: 150},
      {x: 500, y: 100},
      {x: 500, y: 200},
      {x: 600, y: 150}
    ];

    var nodes = [];
    for (var i = 0; i < labels.length; i++) {
      nodes.push({
        id: labels[i],
        label: labels[i],
        x: positions[i].x,
        y: positions[i].y
      });
    }

    var edges = [
      {source: 'A', target: 'B', weight: 1},
      {source: 'A', target: 'C', weight: 1},
      {source: 'B', target: 'C', weight: 1},
      {source: 'B', target: 'D', weight: 1},
      {source: 'C', target: 'D', weight: 1},
      {source: 'D', target: 'E', weight: 1},
      {source: 'E', target: 'F', weight: 1},
      {source: 'E', target: 'G', weight: 1},
      {source: 'F', target: 'G', weight: 1},
      {source: 'F', target: 'H', weight: 1}
    ];

    return {nodes: nodes, edges: edges, directed: false};
  }
};

// Build adjacency matrix from graph
function buildAdjacencyMatrix(graph) {
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var n = nodeIds.length;
  var indexMap = {};

  for (var i = 0; i < nodeIds.length; i++) {
    indexMap[nodeIds[i]] = i;
  }

  var matrix = [];
  for (var i = 0; i < n; i++) {
    matrix[i] = [];
    for (var j = 0; j < n; j++) {
      matrix[i][j] = 0;
    }
  }

  for (var i = 0; i < graph.edges.length; i++) {
    var edge = graph.edges[i];
    var srcIdx = indexMap[edge.source];
    var tgtIdx = indexMap[edge.target];
    var weight = edge.weight || 1;

    matrix[srcIdx][tgtIdx] = weight;
    if (!graph.directed) {
      matrix[tgtIdx][srcIdx] = weight;
    }
  }

  return {matrix: matrix, nodeIds: nodeIds, indexMap: indexMap};
}

// Build adjacency list from graph
function buildAdjacencyList(graph) {
  var adjList = {};

  for (var i = 0; i < graph.nodes.length; i++) {
    adjList[graph.nodes[i].id] = [];
  }

  for (var i = 0; i < graph.edges.length; i++) {
    var edge = graph.edges[i];
    adjList[edge.source].push(edge.target);
    if (!graph.directed) {
      adjList[edge.target].push(edge.source);
    }
  }

  return adjList;
}

// Get neighbors of a node
function getNeighbours(graph, nodeId) {
  var adjList = buildAdjacencyList(graph);
  return adjList[nodeId] || [];
}

// BFS shortest path between two nodes
function bfsShortestPath(graph, source, target) {
  if (source === target) {
    return {path: [source], distance: 0};
  }

  var adjList = buildAdjacencyList(graph);
  var queue = [source];
  var visited = {};
  var parent = {};

  visited[source] = true;
  parent[source] = null;

  while (queue.length > 0) {
    var current = queue.shift();
    var neighbors = adjList[current] || [];

    for (var i = 0; i < neighbors.length; i++) {
      var neighbor = neighbors[i];
      if (!visited[neighbor]) {
        visited[neighbor] = true;
        parent[neighbor] = current;
        queue.push(neighbor);

        if (neighbor === target) {
          // Reconstruct path
          var path = [];
          var node = target;
          while (node !== null) {
            path.unshift(node);
            node = parent[node];
          }
          return {path: path, distance: path.length - 1};
        }
      }
    }
  }

  return null;
}

// All pairs shortest paths using BFS
function allPairsShortestPaths(graph) {
  var distances = {};
  var adjList = buildAdjacencyList(graph);
  var nodeIds = graph.nodes.map(function(n) { return n.id; });

  for (var i = 0; i < nodeIds.length; i++) {
    var source = nodeIds[i];
    distances[source] = {};

    var queue = [source];
    var dist = {};
    dist[source] = 0;

    while (queue.length > 0) {
      var current = queue.shift();
      var neighbors = adjList[current] || [];

      for (var j = 0; j < neighbors.length; j++) {
        var neighbor = neighbors[j];
        if (dist[neighbor] === undefined) {
          dist[neighbor] = dist[current] + 1;
          queue.push(neighbor);
        }
      }
    }

    for (var j = 0; j < nodeIds.length; j++) {
      var target = nodeIds[j];
      distances[source][target] = dist[target] !== undefined ? dist[target] : Infinity;
    }
  }

  return distances;
}

// Find connected components using BFS
function connectedComponents(graph) {
  var adjList = buildAdjacencyList(graph);
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var visited = {};
  var components = [];

  for (var i = 0; i < nodeIds.length; i++) {
    var nodeId = nodeIds[i];
    if (!visited[nodeId]) {
      var component = [];
      var queue = [nodeId];
      visited[nodeId] = true;

      while (queue.length > 0) {
        var current = queue.shift();
        component.push(current);
        var neighbors = adjList[current] || [];

        for (var j = 0; j < neighbors.length; j++) {
          var neighbor = neighbors[j];
          if (!visited[neighbor]) {
            visited[neighbor] = true;
            queue.push(neighbor);
          }
        }
      }

      components.push(component);
    }
  }

  return components;
}

// Deep clone a graph
function cloneGraph(graph) {
  return JSON.parse(JSON.stringify(graph));
}

// Get total degree of a node
function getNodeDegree(graph, nodeId) {
  if (graph.directed) {
    return getInDegree(graph, nodeId) + getOutDegree(graph, nodeId);
  } else {
    var degree = 0;
    for (var i = 0; i < graph.edges.length; i++) {
      var edge = graph.edges[i];
      if (edge.source === nodeId || edge.target === nodeId) {
        degree++;
      }
    }
    return degree;
  }
}

// Get in-degree of a node
function getInDegree(graph, nodeId) {
  var degree = 0;
  for (var i = 0; i < graph.edges.length; i++) {
    if (graph.edges[i].target === nodeId) {
      degree++;
    }
  }
  return degree;
}

// Get out-degree of a node
function getOutDegree(graph, nodeId) {
  var degree = 0;
  for (var i = 0; i < graph.edges.length; i++) {
    if (graph.edges[i].source === nodeId) {
      degree++;
    }
  }
  return degree;
}

// Get total number of edges
function getTotalEdges(graph) {
  return graph.edges.length;
}

// Centrality measures for Social Network Analysis
// Depends on graph-utils.js being loaded globally

// Degree centrality for all nodes
function degreeCentrality(graph) {
  var centrality = {};
  var nodeIds = graph.nodes.map(function(n) { return n.id; });

  for (var i = 0; i < nodeIds.length; i++) {
    centrality[nodeIds[i]] = getNodeDegree(graph, nodeIds[i]);
  }

  return centrality;
}

// Normalized degree centrality
function normalizedDegreeCentrality(graph) {
  var centrality = {};
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var n = nodeIds.length;

  if (n <= 1) {
    for (var i = 0; i < nodeIds.length; i++) {
      centrality[nodeIds[i]] = 0;
    }
    return centrality;
  }

  for (var i = 0; i < nodeIds.length; i++) {
    var nodeId = nodeIds[i];
    centrality[nodeId] = getNodeDegree(graph, nodeId) / (n - 1);
  }

  return centrality;
}

// In/Out degree centrality for directed graphs
function inOutDegreeCentrality(graph) {
  var centrality = {};
  var nodeIds = graph.nodes.map(function(n) { return n.id; });

  for (var i = 0; i < nodeIds.length; i++) {
    var nodeId = nodeIds[i];
    centrality[nodeId] = {
      in: getInDegree(graph, nodeId),
      out: getOutDegree(graph, nodeId)
    };
  }

  return centrality;
}

// Closeness centrality
function closenessCentrality(graph) {
  var centrality = {};
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var n = nodeIds.length;
  var distances = allPairsShortestPaths(graph);

  for (var i = 0; i < nodeIds.length; i++) {
    var nodeId = nodeIds[i];
    var totalDist = 0;
    var reachableCount = 0;

    for (var j = 0; j < nodeIds.length; j++) {
      var otherNodeId = nodeIds[j];
      if (nodeId !== otherNodeId) {
        var dist = distances[nodeId][otherNodeId];
        if (dist !== Infinity) {
          totalDist += dist;
          reachableCount++;
        }
      }
    }

    if (reachableCount === 0 || totalDist === 0) {
      centrality[nodeId] = 0;
    } else {
      centrality[nodeId] = reachableCount / totalDist;
    }
  }

  return centrality;
}

// Betweenness centrality using Brandes' algorithm
function betweennessCentrality(graph) {
  var centrality = {};
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var adjList = buildAdjacencyList(graph);

  for (var i = 0; i < nodeIds.length; i++) {
    centrality[nodeIds[i]] = 0;
  }

  // For each source node
  for (var i = 0; i < nodeIds.length; i++) {
    var s = nodeIds[i];
    var stack = [];
    var pred = {};
    var sigma = {};
    var dist = {};

    for (var j = 0; j < nodeIds.length; j++) {
      pred[nodeIds[j]] = [];
      sigma[nodeIds[j]] = 0;
      dist[nodeIds[j]] = -1;
    }

    sigma[s] = 1;
    dist[s] = 0;

    var queue = [s];

    // BFS forward pass
    while (queue.length > 0) {
      var v = queue.shift();
      stack.push(v);
      var neighbors = adjList[v] || [];

      for (var j = 0; j < neighbors.length; j++) {
        var w = neighbors[j];

        // First time visiting w
        if (dist[w] < 0) {
          queue.push(w);
          dist[w] = dist[v] + 1;
        }

        // Shortest path to w via v
        if (dist[w] === dist[v] + 1) {
          sigma[w] += sigma[v];
          pred[w].push(v);
        }
      }
    }

    // Back-propagation
    var delta = {};
    for (var j = 0; j < nodeIds.length; j++) {
      delta[nodeIds[j]] = 0;
    }

    while (stack.length > 0) {
      var w = stack.pop();
      var preds = pred[w];

      for (var j = 0; j < preds.length; j++) {
        var v = preds[j];
        delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
      }

      if (w !== s) {
        centrality[w] += delta[w];
      }
    }
  }

  // For undirected graphs, divide by 2
  if (!graph.directed) {
    for (var i = 0; i < nodeIds.length; i++) {
      centrality[nodeIds[i]] /= 2;
    }
  }

  return centrality;
}

// Eigenvector centrality using power iteration
function eigenvectorCentrality(graph, options) {
  options = options || {};
  var maxIter = options.maxIter || 100;
  var tolerance = options.tolerance || 0.0001;

  var matrixData = buildAdjacencyMatrix(graph);
  var matrix = matrixData.matrix;
  var nodeIds = matrixData.nodeIds;
  var n = nodeIds.length;

  // Initialize x = [1/n, 1/n, ...]
  var x = [];
  for (var i = 0; i < n; i++) {
    x[i] = 1 / n;
  }

  var iterations = [];
  var values = {};
  for (var i = 0; i < n; i++) {
    values[nodeIds[i]] = x[i];
  }
  iterations.push(JSON.parse(JSON.stringify(values)));

  // Power iteration
  for (var iter = 0; iter < maxIter; iter++) {
    var xNew = [];

    // x_new = A^T * x
    for (var i = 0; i < n; i++) {
      var sum = 0;
      for (var j = 0; j < n; j++) {
        sum += matrix[j][i] * x[j];
      }
      xNew[i] = sum;
    }

    // Normalize (L2 norm)
    var norm = 0;
    for (var i = 0; i < n; i++) {
      norm += xNew[i] * xNew[i];
    }
    norm = Math.sqrt(norm);

    if (norm > 0) {
      for (var i = 0; i < n; i++) {
        xNew[i] /= norm;
      }
    }

    // Check convergence
    var maxDiff = 0;
    for (var i = 0; i < n; i++) {
      var diff = Math.abs(xNew[i] - x[i]);
      if (diff > maxDiff) {
        maxDiff = diff;
      }
    }

    x = xNew;

    var values = {};
    for (var i = 0; i < n; i++) {
      values[nodeIds[i]] = x[i];
    }
    iterations.push(JSON.parse(JSON.stringify(values)));

    if (maxDiff < tolerance) {
      break;
    }
  }

  var finalValues = {};
  for (var i = 0; i < n; i++) {
    finalValues[nodeIds[i]] = x[i];
  }

  return {values: finalValues, iterations: iterations};
}

// Katz centrality
function katzCentrality(graph, options) {
  options = options || {};
  var alpha = options.alpha !== undefined ? options.alpha : 0.1;
  var beta = options.beta !== undefined ? options.beta : 1.0;
  var maxIter = options.maxIter || 100;
  var tolerance = options.tolerance || 0.0001;

  var matrixData = buildAdjacencyMatrix(graph);
  var matrix = matrixData.matrix;
  var nodeIds = matrixData.nodeIds;
  var n = nodeIds.length;

  // Initialize x = [beta, beta, ...]
  var x = [];
  for (var i = 0; i < n; i++) {
    x[i] = beta;
  }

  var iterations = [];
  var values = {};
  for (var i = 0; i < n; i++) {
    values[nodeIds[i]] = x[i];
  }
  iterations.push(JSON.parse(JSON.stringify(values)));

  // Iterative: x_next[i] = alpha * sum_j A[j][i] * x[j] + beta
  for (var iter = 0; iter < maxIter; iter++) {
    var xNew = [];

    for (var i = 0; i < n; i++) {
      var sum = 0;
      for (var j = 0; j < n; j++) {
        sum += matrix[j][i] * x[j];
      }
      xNew[i] = alpha * sum + beta;
    }

    // Check convergence
    var maxDiff = 0;
    for (var i = 0; i < n; i++) {
      var diff = Math.abs(xNew[i] - x[i]);
      if (diff > maxDiff) {
        maxDiff = diff;
      }
    }

    x = xNew;

    var values = {};
    for (var i = 0; i < n; i++) {
      values[nodeIds[i]] = x[i];
    }
    iterations.push(JSON.parse(JSON.stringify(values)));

    if (maxDiff < tolerance) {
      break;
    }
  }

  var finalValues = {};
  for (var i = 0; i < n; i++) {
    finalValues[nodeIds[i]] = x[i];
  }

  return {values: finalValues, iterations: iterations};
}

// PageRank centrality
function pageRank(graph, options) {
  options = options || {};
  var alpha = options.alpha !== undefined ? options.alpha : 0.85;
  var beta = options.beta !== undefined ? options.beta : 0.15;
  var maxIter = options.maxIter || 100;
  var tolerance = options.tolerance || 0.0001;

  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var n = nodeIds.length;
  var indexMap = {};

  for (var i = 0; i < nodeIds.length; i++) {
    indexMap[nodeIds[i]] = i;
  }

  // Calculate out-degrees
  var outDeg = [];
  for (var i = 0; i < n; i++) {
    outDeg[i] = 0;
  }

  for (var i = 0; i < graph.edges.length; i++) {
    var edge = graph.edges[i];
    var srcIdx = indexMap[edge.source];
    outDeg[srcIdx]++;
  }

  // Initialize PR = [1/n, 1/n, ...]
  var pr = [];
  for (var i = 0; i < n; i++) {
    pr[i] = 1 / n;
  }

  var iterations = [];
  var values = {};
  for (var i = 0; i < n; i++) {
    values[nodeIds[i]] = pr[i];
  }
  iterations.push(JSON.parse(JSON.stringify(values)));

  // Iterative: PR_new[i] = beta/n + alpha * sum_{j->i} PR[j] / outDeg[j]
  for (var iter = 0; iter < maxIter; iter++) {
    var prNew = [];

    // Initialize with beta/n
    for (var i = 0; i < n; i++) {
      prNew[i] = beta / n;
    }

    // Add contributions from incoming edges
    for (var i = 0; i < graph.edges.length; i++) {
      var edge = graph.edges[i];
      var srcIdx = indexMap[edge.source];
      var tgtIdx = indexMap[edge.target];

      if (outDeg[srcIdx] > 0) {
        prNew[tgtIdx] += alpha * pr[srcIdx] / outDeg[srcIdx];
      }
    }

    // Handle dangling nodes (nodes with outDeg = 0)
    var danglingSum = 0;
    for (var i = 0; i < n; i++) {
      if (outDeg[i] === 0) {
        danglingSum += pr[i];
      }
    }

    // Distribute dangling PR equally
    var danglingContrib = alpha * danglingSum / n;
    for (var i = 0; i < n; i++) {
      prNew[i] += danglingContrib;
    }

    // Check convergence
    var maxDiff = 0;
    for (var i = 0; i < n; i++) {
      var diff = Math.abs(prNew[i] - pr[i]);
      if (diff > maxDiff) {
        maxDiff = diff;
      }
    }

    pr = prNew;

    var values = {};
    for (var i = 0; i < n; i++) {
      values[nodeIds[i]] = pr[i];
    }
    iterations.push(JSON.parse(JSON.stringify(values)));

    if (maxDiff < tolerance) {
      break;
    }
  }

  var finalValues = {};
  for (var i = 0; i < n; i++) {
    finalValues[nodeIds[i]] = pr[i];
  }

  return {values: finalValues, iterations: iterations};
}

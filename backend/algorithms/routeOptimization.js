class Graph {
    constructor() {
        this.nodes = {};
    }

    addNode(node) {
        this.nodes[node] = this.nodes[node] || {};
    }

    addEdge(node1, node2, weight) {
        this.nodes[node1][node2] = weight;
        this.nodes[node2][node1] = weight; // for undirected graph
    }

    getNeighbors(node) {
        return this.nodes[node];
    }
}

function optimizeRoute(graph, startNode) {
    let distances = {};
    let priorityQueue = new MinPriorityQueue();
    let previous = {};

    for (let node in graph.nodes) {
        distances[node] = Infinity;
        previous[node] = null;
        priorityQueue.enqueue(node, distances[node]);
    }
    distances[startNode] = 0;
    priorityQueue.enqueue(startNode, 0);

    while (!priorityQueue.isEmpty()) {
        let smallest = priorityQueue.dequeue().element;

        for (let neighbor in graph.getNeighbors(smallest)) {
            let alt = distances[smallest] + graph.getNeighbors(smallest)[neighbor];
            if (alt < distances[neighbor]) {
                distances[neighbor] = alt;
                previous[neighbor] = smallest;
                priorityQueue.enqueue(neighbor, distances[neighbor]);
            }
        }
    }

    return distances;
}

class MinPriorityQueue {
    constructor() {
        this.items = [];
    }

    enqueue(element, priority) {
        this.items.push({element, priority});
        this.items.sort((a, b) => a.priority - b.priority);
    }

    dequeue() {
        return this.items.shift();
    }

    isEmpty() {
        return this.items.length === 0;
    }
}

module.exports = { Graph, optimizeRoute };
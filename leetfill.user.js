// ==UserScript==
// @name         LeetFill
// @namespace    https://github.com/Relilah-Wareen/LeetFill
// @version      1.0.7
// @description  Context-aware code completion for LeetCode's Monaco editor. Supports C++, Java 21, Python — container methods, algorithm snippets (for/while/dfs/bfs), variable type tracking, #include headers, function signature hints, and Chinese punctuation errors.
// @author       Relilah-Wareen
// @license      MIT
// @match        https://leetcode.com/problems/*
// @match        https://leetcode.cn/problems/*
// @match        https://www.leetcode.com/problems/*
// @match        https://www.leetcode.cn/problems/*
// @grant        unsafeWindow
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';

    // ============================================================
    //  SECTION 1: API Dictionaries
    //  Java entries can also include fields, staticMethods, staticFields and nestedTypes.
    //  signatures: methodName -> { params: [...], return: '...' }
    // ============================================================

    // --- C++ STL Member Methods ---
    const CPP_API = {
        'vector': {
            methods: ['push_back', 'pop_back', 'size', 'empty', 'clear', 'resize', 'reserve',
                      'begin', 'end', 'rbegin', 'rend', 'front', 'back', 'insert', 'erase',
                      'emplace_back', 'emplace', 'shrink_to_fit', 'capacity', 'data', 'at', 'swap'],
            signatures: {
                'push_back':    { params: ['const T& value'], ret: 'void' },
                'pop_back':     { params: [], ret: 'void' },
                'size':         { params: [], ret: 'size_t' },
                'empty':        { params: [], ret: 'bool' },
                'clear':        { params: [], ret: 'void' },
                'resize':       { params: ['size_t count', 'const T& value = T()'], ret: 'void' },
                'reserve':      { params: ['size_t new_cap'], ret: 'void' },
                'front':        { params: [], ret: 'T&' },
                'back':         { params: [], ret: 'T&' },
                'insert':       { params: ['iterator pos', 'const T& value'], ret: 'iterator' },
                'erase':        { params: ['iterator pos'], ret: 'iterator' },
                'emplace_back': { params: ['Args&&... args'], ret: 'void' },
                'at':           { params: ['size_t index'], ret: 'T&' },
                'data':         { params: [], ret: 'T*' },
                'capacity':     { params: [], ret: 'size_t' },
                'swap':         { params: ['vector& other'], ret: 'void' }
            }
        },
        'string': {
            methods: ['length', 'size', 'substr', 'find', 'rfind', 'push_back', 'pop_back',
                      'empty', 'clear', 'c_str', 'append', 'replace', 'insert', 'erase',
                      'compare', 'starts_with', 'ends_with', 'at', 'front', 'back', 'resize'],
            signatures: {
                'substr':     { params: ['size_t pos = 0', 'size_t count = npos'], ret: 'string' },
                'find':       { params: ['const string& str', 'size_t pos = 0'], ret: 'size_t' },
                'rfind':      { params: ['const string& str', 'size_t pos = npos'], ret: 'size_t' },
                'append':     { params: ['const string& str'], ret: 'string&' },
                'replace':    { params: ['size_t pos', 'size_t count', 'const string& str'], ret: 'string&' },
                'compare':    { params: ['const string& str'], ret: 'int' },
                'starts_with':{ params: ['const string& prefix'], ret: 'bool' },
                'ends_with':  { params: ['const string& suffix'], ret: 'bool' },
                'c_str':      { params: [], ret: 'const char*' }
            }
        },
        'stack': {
            methods: ['push', 'pop', 'top', 'empty', 'size', 'emplace', 'swap'],
            signatures: {
                'push':    { params: ['const T& value'], ret: 'void' },
                'pop':     { params: [], ret: 'void' },
                'top':     { params: [], ret: 'T&' },
                'empty':   { params: [], ret: 'bool' },
                'size':    { params: [], ret: 'size_t' },
                'emplace': { params: ['Args&&... args'], ret: 'void' }
            }
        },
        'queue': {
            methods: ['push', 'pop', 'front', 'back', 'empty', 'size', 'emplace', 'swap'],
            signatures: {
                'push':  { params: ['const T& value'], ret: 'void' },
                'pop':   { params: [], ret: 'void' },
                'front': { params: [], ret: 'T&' },
                'back':  { params: [], ret: 'T&' },
                'empty': { params: [], ret: 'bool' },
                'size':  { params: [], ret: 'size_t' }
            }
        },
        'deque': {
            methods: ['push_back', 'push_front', 'pop_back', 'pop_front', 'front', 'back',
                      'empty', 'size', 'clear', 'insert', 'erase', 'at', 'begin', 'end'],
            signatures: {
                'push_back':  { params: ['const T& value'], ret: 'void' },
                'push_front': { params: ['const T& value'], ret: 'void' },
                'pop_back':   { params: [], ret: 'void' },
                'pop_front':  { params: [], ret: 'void' },
                'front':      { params: [], ret: 'T&' },
                'back':       { params: [], ret: 'T&' },
                'at':         { params: ['size_t index'], ret: 'T&' }
            }
        },
        'priority_queue': {
            methods: ['push', 'pop', 'top', 'empty', 'size', 'emplace', 'swap'],
            signatures: {
                'push':  { params: ['const T& value'], ret: 'void' },
                'pop':   { params: [], ret: 'void' },
                'top':   { params: [], ret: 'const T&' },
                'empty': { params: [], ret: 'bool' },
                'size':  { params: [], ret: 'size_t' }
            }
        },
        'set': {
            methods: ['insert', 'erase', 'find', 'count', 'begin', 'end', 'size', 'empty',
                      'clear', 'lower_bound', 'upper_bound', 'emplace', 'swap', 'contains'],
            signatures: {
                'insert':       { params: ['const T& value'], ret: 'pair<iterator,bool>' },
                'erase':        { params: ['const T& value'], ret: 'size_t' },
                'find':         { params: ['const T& value'], ret: 'iterator' },
                'count':        { params: ['const T& value'], ret: 'size_t' },
                'lower_bound':  { params: ['const T& value'], ret: 'iterator' },
                'upper_bound':  { params: ['const T& value'], ret: 'iterator' },
                'contains':     { params: ['const T& value'], ret: 'bool' }
            }
        },
        'unordered_set': {
            methods: ['insert', 'erase', 'find', 'count', 'begin', 'end', 'size', 'empty',
                      'clear', 'emplace', 'swap', 'contains', 'bucket_count', 'load_factor'],
            signatures: {
                'insert':   { params: ['const T& value'], ret: 'pair<iterator,bool>' },
                'erase':    { params: ['const T& value'], ret: 'size_t' },
                'find':     { params: ['const T& value'], ret: 'iterator' },
                'count':    { params: ['const T& value'], ret: 'size_t' },
                'contains': { params: ['const T& value'], ret: 'bool' }
            }
        },
        'map': {
            methods: ['insert', 'erase', 'find', 'count', 'begin', 'end', 'size', 'empty',
                      'clear', 'lower_bound', 'upper_bound', 'emplace', 'swap', 'contains', 'at'],
            signatures: {
                'insert':      { params: ['const pair<K,V>& value'], ret: 'pair<iterator,bool>' },
                'erase':       { params: ['const K& key'], ret: 'size_t' },
                'find':        { params: ['const K& key'], ret: 'iterator' },
                'count':       { params: ['const K& key'], ret: 'size_t' },
                'at':          { params: ['const K& key'], ret: 'V&' },
                'lower_bound': { params: ['const K& key'], ret: 'iterator' },
                'upper_bound': { params: ['const K& key'], ret: 'iterator' },
                'contains':    { params: ['const K& key'], ret: 'bool' }
            }
        },
        'unordered_map': {
            methods: ['insert', 'erase', 'find', 'count', 'begin', 'end', 'size', 'empty',
                      'clear', 'emplace', 'swap', 'contains', 'at', 'bucket_count'],
            signatures: {
                'insert':   { params: ['const pair<K,V>& value'], ret: 'pair<iterator,bool>' },
                'erase':    { params: ['const K& key'], ret: 'size_t' },
                'find':     { params: ['const K& key'], ret: 'iterator' },
                'count':    { params: ['const K& key'], ret: 'size_t' },
                'at':       { params: ['const K& key'], ret: 'V&' },
                'contains': { params: ['const K& key'], ret: 'bool' }
            }
        },
        'pair': {
            methods: ['first', 'second'],
            signatures: {}
        },
        // LeetCode-specific
        'TreeNode': {
            methods: ['val', 'left', 'right'],
            signatures: {}
        },
        'ListNode': {
            methods: ['val', 'next'],
            signatures: {}
        }
    };

    // --- C++ Global Snippets ---
    const CPP_SNIPPETS = [
        {
            label: 'for',
            snippet: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n\t${0}\n}',
            detail: 'For loop (index-based)'
        },
        {
            label: 'for-range',
            snippet: 'for (auto& ${1:x} : ${2:container}) {\n\t${0}\n}',
            detail: 'Range-based for loop'
        },
        {
            label: 'for-iter',
            snippet: 'for (auto it = ${1:container}.begin(); it != ${1:container}.end(); ++it) {\n\t${0}\n}',
            detail: 'Iterator-based for loop'
        },
        {
            label: 'while',
            snippet: 'while (${1:condition}) {\n\t${0}\n}',
            detail: 'While loop'
        },
        {
            label: 'if',
            snippet: 'if (${1:condition}) {\n\t${0}\n}',
            detail: 'If statement'
        },
        {
            label: 'if-else',
            snippet: 'if (${1:condition}) {\n\t${0}\n} else {\n\t\n}',
            detail: 'If-else statement'
        },
        {
            label: 'dfs',
            snippet: 'function<void(int)> dfs = [&](int ${1:u}) {\n\tif (${1:u} == ${2:target}) return;\n\tvisited[${1:u}] = true;\n\tfor (auto& ${3:v} : adj[${1:u}]) {\n\t\tif (!visited[${3:v}]) dfs(${3:v});\n\t}\n};',
            detail: 'DFS Template (lambda recursion)'
        },
        {
            label: 'bfs',
            snippet: 'queue<int> q;\nq.push(${1:start});\nvisited[${1:start}] = true;\nwhile (!q.empty()) {\n\tint ${2:u} = q.front(); q.pop();\n\t${0}\n\tfor (auto& ${3:v} : adj[${2:u}]) {\n\t\tif (!visited[${3:v}]) {\n\t\t\tvisited[${3:v}] = true;\n\t\t\tq.push(${3:v});\n\t\t}\n\t}\n}',
            detail: 'BFS Template'
        },
        {
            label: 'binary_search',
            snippet: 'int l = 0, r = ${1:n} - 1;\nwhile (l <= r) {\n\tint mid = l + (r - l) / 2;\n\tif (${2:check}(mid)) {\n\t\tl = mid + 1;\n\t} else {\n\t\tr = mid - 1;\n\t}\n}',
            detail: 'Binary Search Template'
        },
        {
            label: 'lower_bound',
            snippet: 'int idx = lower_bound(${1:container}.begin(), ${1:container}.end(), ${2:target}) - ${1:container}.begin();',
            detail: 'lower_bound usage'
        },
        {
            label: 'upper_bound',
            snippet: 'int idx = upper_bound(${1:container}.begin(), ${1:container}.end(), ${2:target}) - ${1:container}.begin();',
            detail: 'upper_bound usage'
        },
        {
            label: 'sort',
            snippet: 'sort(${1:container}.begin(), ${1:container}.end());',
            detail: 'Sort ascending'
        },
        {
            label: 'sort-desc',
            snippet: 'sort(${1:container}.begin(), ${1:container}.end(), greater<int>());',
            detail: 'Sort descending'
        },
        {
            label: 'sort-cmp',
            snippet: 'sort(${1:container}.begin(), ${1:container}.end(), [&](auto& a, auto& b) {\n\treturn ${0};\n});',
            detail: 'Sort with custom comparator'
        },
        {
            label: 'memset',
            snippet: 'memset(${1:arr}, ${2:0}, sizeof(${1:arr}));',
            detail: 'Zero-initialize array'
        },
        {
            label: 'accumulate',
            snippet: 'accumulate(${1:container}.begin(), ${1:container}.end(), ${2:0LL})',
            detail: 'Sum of elements'
        },
        {
            label: 'max',
            snippet: 'max(${1:a}, ${2:b})',
            detail: 'Maximum of two values'
        },
        {
            label: 'min',
            snippet: 'min(${1:a}, ${2:b})',
            detail: 'Minimum of two values'
        },
        {
            label: 'reverse',
            snippet: 'reverse(${1:container}.begin(), ${1:container}.end());',
            detail: 'Reverse a range'
        },
        {
            label: 'lambda',
            snippet: 'auto ${1:name} = [&](${2:params}) {\n\t${0}\n};',
            detail: 'Lambda function'
        },
        {
            label: 'gcd',
            snippet: 'gcd(${1:a}, ${2:b})',
            detail: 'Greatest common divisor (C++17)'
        },
        {
            label: 'swap',
            snippet: 'swap(${1:a}, ${2:b});',
            detail: 'Swap two values'
        }
    ];

    // --- C++ Keywords ---
    const CPP_KEYWORDS = ['return', 'break', 'continue', 'true', 'false', 'nullptr',
        'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default',
        'struct', 'class', 'public', 'private', 'protected', 'virtual', 'override',
        'const', 'static', 'constexpr', 'auto', 'sizeof', 'typedef', 'using', 'namespace',
        'new', 'delete', 'this', 'template', 'typename', 'explicit', 'noexcept'];

    // --- C++ Standard Utility Functions ---
    const CPP_UTIL_FUNCTIONS = ['sort', 'reverse', 'max', 'min', 'abs', 'swap', 'gcd',
        'accumulate', 'lower_bound', 'upper_bound', 'binary_search', 'unique', 'find',
        'count', 'fill', 'memset', 'memcpy', 'iota', 'next_permutation', 'prev_permutation'];

    // --- C++ Standard Library Headers (for #include completion) ---
    const CPP_HEADERS = [
        { label: 'algorithm',    detail: 'sort, lower_bound, upper_bound, max, min, reverse, fill, next_permutation, unique' },
        { label: 'vector',       detail: 'Dynamic array container' },
        { label: 'string',       detail: 'std::string class' },
        { label: 'map',          detail: 'Ordered key-value map (Red-Black Tree)' },
        { label: 'unordered_map',detail: 'Hash table key-value map' },
        { label: 'set',          detail: 'Ordered unique element set' },
        { label: 'unordered_set',detail: 'Hash table element set' },
        { label: 'queue',        detail: 'FIFO queue adapter' },
        { label: 'stack',        detail: 'LIFO stack adapter' },
        { label: 'deque',        detail: 'Double-ended queue' },
        { label: 'priority_queue',detail: 'Heap-based priority queue' },
        { label: 'list',         detail: 'Doubly linked list' },
        { label: 'numeric',      detail: 'accumulate, gcd, lcm, iota' },
        { label: 'cmath',        detail: 'sqrt, pow, abs, ceil, floor, log, sin, cos' },
        { label: 'iostream',     detail: 'cin, cout, cerr' },
        { label: 'functional',   detail: 'std::function, std::hash, std::greater, std::less' },
        { label: 'utility',      detail: 'std::pair, std::move, std::swap, std::exchange' },
        { label: 'tuple',        detail: 'std::tuple, std::get, std::tie' },
        { label: 'array',        detail: 'Fixed-size array container' },
        { label: 'bitset',       detail: 'Fixed-size bitset for bit manipulation' },
        { label: 'cstring',      detail: 'memset, memcpy, strlen, strcmp (C string functions)' },
        { label: 'climits',      detail: 'INT_MAX, INT_MIN, LLONG_MAX' },
        { label: 'cstdint',      detail: 'int64_t, uint32_t, INT32_MAX' },
        { label: 'iterator',     detail: 'begin, end, rbegin, rend, iterator_traits' },
        { label: 'memory',       detail: 'shared_ptr, unique_ptr, make_shared, allocator' },
        { label: 'sstream',      detail: 'stringstream, istringstream, ostringstream' },
        { label: 'cstdlib',      detail: 'qsort, bsearch, rand, srand, atoi, malloc, free' },
        { label: 'regex',        detail: 'Regular expression matching' },
    ];

    // --- Java 21: common LeetCode APIs ---
    // Keep static members separate. Interface factories such as List.of are not inherited.
    const JAVA_COLLECTION = [
        'add', 'remove', 'size', 'isEmpty', 'clear', 'contains', 'toArray', 'iterator',
        'addAll', 'removeAll', 'removeIf', 'retainAll', 'containsAll', 'forEach', 'stream', 'parallelStream'
    ];
    const JAVA_ENDS = ['getFirst', 'getLast', 'removeFirst', 'removeLast', 'reversed'];
    const JAVA_SEQUENCED = [...JAVA_ENDS, 'addFirst', 'addLast'];
    const JAVA_LIST = [
        ...JAVA_COLLECTION, ...JAVA_SEQUENCED, 'get', 'set', 'indexOf', 'lastIndexOf',
        'subList', 'listIterator', 'sort', 'replaceAll'
    ];
    const JAVA_QUEUE = [...JAVA_COLLECTION, 'offer', 'poll', 'peek', 'element'];
    const JAVA_DEQUE = [
        ...JAVA_QUEUE, ...JAVA_SEQUENCED, 'offerFirst', 'offerLast', 'pollFirst', 'pollLast',
        'peekFirst', 'peekLast', 'push', 'pop', 'removeFirstOccurrence', 'removeLastOccurrence', 'descendingIterator'
    ];
    const JAVA_MAP = [
        'put', 'get', 'remove', 'containsKey', 'containsValue', 'size', 'isEmpty', 'clear',
        'keySet', 'values', 'entrySet', 'getOrDefault', 'putIfAbsent', 'putAll', 'replace',
        'replaceAll', 'forEach', 'computeIfAbsent', 'computeIfPresent', 'compute', 'merge'
    ];
    const JAVA_MAP_VIEWS = [
        'firstEntry', 'lastEntry', 'pollFirstEntry', 'pollLastEntry', 'reversed',
        'sequencedKeySet', 'sequencedValues', 'sequencedEntrySet'
    ];
    const JAVA_SEQUENCED_MAP = [...JAVA_MAP, ...JAVA_MAP_VIEWS, 'putFirst', 'putLast'];
    // Sorted containers determine their own order. Positional insertion would throw.
    const JAVA_SORTED_MAP = [
        ...JAVA_MAP, ...JAVA_MAP_VIEWS, 'firstKey', 'lastKey', 'headMap', 'tailMap', 'subMap', 'comparator'
    ];
    const JAVA_NAVIGABLE_MAP = [
        ...JAVA_SORTED_MAP, 'floorKey', 'ceilingKey', 'lowerKey', 'higherKey', 'floorEntry',
        'ceilingEntry', 'lowerEntry', 'higherEntry', 'descendingMap', 'navigableKeySet', 'descendingKeySet'
    ];
    const JAVA_SORTED_SET = [
        ...JAVA_COLLECTION, ...JAVA_ENDS, 'first', 'last', 'headSet', 'tailSet', 'subSet', 'comparator'
    ];
    const JAVA_NAVIGABLE_SET = [
        ...JAVA_SORTED_SET, 'floor', 'ceiling', 'higher', 'lower', 'pollFirst', 'pollLast',
        'descendingSet', 'descendingIterator'
    ];
    const JAVA_INTEGER_UTILS = [
        'valueOf', 'compare', 'compareUnsigned', 'min', 'max', 'sum', 'signum', 'toString',
        'toBinaryString', 'toHexString', 'toOctalString', 'toUnsignedString', 'bitCount',
        'highestOneBit', 'lowestOneBit', 'numberOfLeadingZeros', 'numberOfTrailingZeros',
        'reverse', 'reverseBytes', 'rotateLeft', 'rotateRight', 'divideUnsigned', 'remainderUnsigned'
    ];
    const JAVA_INTEGER_FIELDS = ['MAX_VALUE', 'MIN_VALUE', 'SIZE', 'BYTES'];
    const JAVA_NUMBER = ['intValue', 'longValue', 'doubleValue', 'compareTo', 'equals', 'toString'];
    const JAVA_STREAM = [
        'filter', 'map', 'flatMap', 'distinct', 'sorted', 'limit', 'skip', 'takeWhile', 'dropWhile',
        'peek', 'forEach', 'forEachOrdered', 'toArray', 'collect', 'reduce', 'count', 'min', 'max',
        'anyMatch', 'allMatch', 'noneMatch', 'findFirst', 'findAny', 'iterator'
    ];
    const JAVA_STREAM_FACTORIES = ['of', 'empty', 'iterate', 'generate', 'concat'];
    const JAVA_NUMBER_STREAM = [...JAVA_STREAM, 'mapToObj', 'boxed', 'sum', 'average', 'summaryStatistics'];
    const JAVA_OPTIONAL = ['isPresent', 'isEmpty', 'ifPresent', 'orElse', 'orElseGet', 'orElseThrow', 'stream'];

    const JAVA_API = {
        'ArrayList': {
            methods: [...JAVA_LIST, 'ensureCapacity', 'trimToSize'],
            signatures: {
                'add':    { params: ['E element'], ret: 'boolean' },
                'addAt':  { params: ['int index', 'E element'], ret: 'void' },
                'get':    { params: ['int index'], ret: 'E' },
                'set':    { params: ['int index', 'E element'], ret: 'E' },
                'remove': { params: ['int index'], ret: 'E' },
                'size':   { params: [], ret: 'int' },
                'contains': { params: ['Object o'], ret: 'boolean' },
                'indexOf': { params: ['Object o'], ret: 'int' },
                'isEmpty': { params: [], ret: 'boolean' },
                'clear':  { params: [], ret: 'void' }
            }
        },
        'LinkedList': {
            methods: [...new Set([...JAVA_LIST, ...JAVA_DEQUE])],
            signatures: {
                'addFirst':    { params: ['E element'], ret: 'void' },
                'addLast':     { params: ['E element'], ret: 'void' },
                'getFirst':    { params: [], ret: 'E' },
                'getLast':     { params: [], ret: 'E' },
                'removeFirst': { params: [], ret: 'E' },
                'removeLast':  { params: [], ret: 'E' },
                'peek':        { params: [], ret: 'E' },
                'poll':        { params: [], ret: 'E' },
                'push':        { params: ['E element'], ret: 'void' },
                'pop':         { params: [], ret: 'E' },
                'offer':       { params: ['E element'], ret: 'boolean' }
            }
        },
        'HashMap': {
            methods: JAVA_MAP,
            staticMethods: ['newHashMap'],
            signatures: {
                'put':          { params: ['K key', 'V value'], ret: 'V' },
                'get':          { params: ['Object key'], ret: 'V' },
                'remove':       { params: ['Object key'], ret: 'V' },
                'containsKey':  { params: ['Object key'], ret: 'boolean' },
                'containsValue':{ params: ['Object value'], ret: 'boolean' },
                'getOrDefault': { params: ['Object key', 'V defaultValue'], ret: 'V' },
                'putIfAbsent':  { params: ['K key', 'V value'], ret: 'V' },
                'keySet':       { params: [], ret: 'Set<K>' },
                'values':       { params: [], ret: 'Collection<V>' },
                'entrySet':     { params: [], ret: 'Set<Map.Entry<K,V>>' }
            }
        },
        'HashSet': {
            methods: JAVA_COLLECTION,
            staticMethods: ['newHashSet'],
            signatures: {
                'add':      { params: ['E element'], ret: 'boolean' },
                'remove':   { params: ['Object o'], ret: 'boolean' },
                'contains': { params: ['Object o'], ret: 'boolean' },
                'size':     { params: [], ret: 'int' },
                'isEmpty':  { params: [], ret: 'boolean' },
                'clear':    { params: [], ret: 'void' }
            }
        },
        'Stack': {
            methods: [...JAVA_LIST, 'push', 'pop', 'peek', 'empty', 'search'],
            signatures: {
                'push':   { params: ['E item'], ret: 'E' },
                'pop':    { params: [], ret: 'E' },
                'peek':   { params: [], ret: 'E' },
                'empty':  { params: [], ret: 'boolean' },
                'search': { params: ['Object o'], ret: 'int' },
                'size':   { params: [], ret: 'int' }
            }
        },
        'Queue': {
            methods: JAVA_QUEUE,
            signatures: {
                'offer':  { params: ['E element'], ret: 'boolean' },
                'poll':   { params: [], ret: 'E' },
                'peek':   { params: [], ret: 'E' },
                'element':{ params: [], ret: 'E' },
                'add':    { params: ['E element'], ret: 'boolean' },
                'remove': { params: [], ret: 'E' }
            }
        },
        'Deque': {
            methods: JAVA_DEQUE,
            signatures: {
                'addFirst':    { params: ['E element'], ret: 'void' },
                'addLast':     { params: ['E element'], ret: 'void' },
                'pollFirst':   { params: [], ret: 'E' },
                'pollLast':    { params: [], ret: 'E' },
                'peekFirst':   { params: [], ret: 'E' },
                'peekLast':    { params: [], ret: 'E' }
            }
        },
        'PriorityQueue': {
            methods: [...JAVA_QUEUE, 'comparator'],
            signatures: {
                'offer':  { params: ['E element'], ret: 'boolean' },
                'poll':   { params: [], ret: 'E' },
                'peek':   { params: [], ret: 'E' },
                'add':    { params: ['E element'], ret: 'boolean' },
                'remove': { params: ['Object o'], ret: 'boolean' }
            }
        },
        'TreeMap': {
            methods: JAVA_NAVIGABLE_MAP,
            signatures: {
                'put':        { params: ['K key', 'V value'], ret: 'V' },
                'get':        { params: ['Object key'], ret: 'V' },
                'firstKey':   { params: [], ret: 'K' },
                'lastKey':    { params: [], ret: 'K' },
                'floorKey':   { params: ['K key'], ret: 'K' },
                'ceilingKey': { params: ['K key'], ret: 'K' }
            }
        },
        'TreeSet': {
            methods: JAVA_NAVIGABLE_SET,
            signatures: {
                'add':     { params: ['E element'], ret: 'boolean' },
                'first':   { params: [], ret: 'E' },
                'last':    { params: [], ret: 'E' },
                'floor':   { params: ['E element'], ret: 'E' },
                'ceiling': { params: ['E element'], ret: 'E' }
            }
        },
        'String': {
            methods: ['length', 'charAt', 'substring', 'indexOf', 'lastIndexOf', 'contains',
                      'startsWith', 'endsWith', 'replace', 'replaceAll', 'replaceFirst', 'split', 'trim',
                      'toLowerCase', 'toUpperCase', 'toCharArray', 'equals', 'equalsIgnoreCase', 'compareTo',
                      'isEmpty', 'isBlank', 'matches', 'repeat', 'strip', 'stripLeading', 'stripTrailing',
                      'concat', 'chars', 'codePoints', 'codePointAt', 'getChars', 'lines', 'formatted'],
            staticMethods: ['valueOf', 'join', 'format', 'copyValueOf'],
            signatures: {
                'charAt':    { params: ['int index'], ret: 'char' },
                'substring': { params: ['int beginIndex', 'int endIndex'], ret: 'String' },
                'indexOf':   { params: ['String str'], ret: 'int' },
                'contains':  { params: ['CharSequence s'], ret: 'boolean' },
                'replace':   { params: ['CharSequence target', 'CharSequence replacement'], ret: 'String' },
                'split':     { params: ['String regex'], ret: 'String[]' },
                'equals':    { params: ['Object obj'], ret: 'boolean' }
            }
        },
        'List': {
            methods: JAVA_LIST,
            staticMethods: ['of', 'copyOf'],
            signatures: {
                'add':    { params: ['E element'], ret: 'boolean' },
                'get':    { params: ['int index'], ret: 'E' },
                'set':    { params: ['int index', 'E element'], ret: 'E' },
                'remove': { params: ['int index'], ret: 'E' },
                'size':   { params: [], ret: 'int' },
                'contains': { params: ['Object o'], ret: 'boolean' },
                'isEmpty': { params: [], ret: 'boolean' },
                'clear':  { params: [], ret: 'void' }
            }
        },
        'Map': {
            methods: JAVA_MAP,
            staticMethods: ['of', 'ofEntries', 'entry', 'copyOf'],
            nestedTypes: ['Entry'],
            signatures: {
                'put':          { params: ['K key', 'V value'], ret: 'V' },
                'get':          { params: ['Object key'], ret: 'V' },
                'remove':       { params: ['Object key'], ret: 'V' },
                'containsKey':  { params: ['Object key'], ret: 'boolean' },
                'containsValue':{ params: ['Object value'], ret: 'boolean' },
                'getOrDefault': { params: ['Object key', 'V defaultValue'], ret: 'V' },
                'keySet':       { params: [], ret: 'Set<K>' },
                'values':       { params: [], ret: 'Collection<V>' },
                'entrySet':     { params: [], ret: 'Set<Map.Entry<K,V>>' }
            }
        },
        'Set': {
            methods: JAVA_COLLECTION,
            staticMethods: ['of', 'copyOf'],
            signatures: {
                'add':      { params: ['E element'], ret: 'boolean' },
                'remove':   { params: ['Object o'], ret: 'boolean' },
                'contains': { params: ['Object o'], ret: 'boolean' },
                'size':     { params: [], ret: 'int' },
                'isEmpty':  { params: [], ret: 'boolean' },
                'clear':    { params: [], ret: 'void' }
            }
        },
        'StringBuilder': {
            methods: ['append', 'insert', 'delete', 'deleteCharAt', 'replace', 'reverse', 'repeat',
                      'length', 'isEmpty', 'charAt', 'setCharAt', 'setLength', 'toString', 'substring',
                      'indexOf', 'lastIndexOf', 'capacity', 'ensureCapacity', 'appendCodePoint', 'chars', 'codePoints'],
            signatures: {
                'append':      { params: ['String str'], ret: 'StringBuilder' },
                'insert':      { params: ['int offset', 'String str'], ret: 'StringBuilder' },
                'delete':      { params: ['int start', 'int end'], ret: 'StringBuilder' },
                'deleteCharAt':{ params: ['int index'], ret: 'StringBuilder' },
                'reverse':     { params: [], ret: 'StringBuilder' },
                'toString':    { params: [], ret: 'String' }
            }
        },
        'Collection': {
            methods: JAVA_COLLECTION,
            signatures: {
                'add':      { params: ['E element'], ret: 'boolean' },
                'remove':   { params: ['Object o'], ret: 'boolean' },
                'contains': { params: ['Object o'], ret: 'boolean' },
                'size':     { params: [], ret: 'int' },
                'isEmpty':  { params: [], ret: 'boolean' },
                'clear':    { params: [], ret: 'void' }
            }
        },
        // Collections, iterators and entries
        'ArrayDeque': { methods: JAVA_DEQUE },
        'SequencedCollection': { methods: [...JAVA_COLLECTION, ...JAVA_SEQUENCED] },
        'SequencedSet': { methods: [...JAVA_COLLECTION, ...JAVA_SEQUENCED] },
        'SequencedMap': { methods: JAVA_SEQUENCED_MAP },
        'LinkedHashMap': { methods: JAVA_SEQUENCED_MAP, staticMethods: ['newLinkedHashMap', 'newHashMap'] },
        'LinkedHashSet': { methods: [...JAVA_COLLECTION, ...JAVA_SEQUENCED], staticMethods: ['newLinkedHashSet', 'newHashSet'] },
        'SortedMap': { methods: JAVA_SORTED_MAP },
        'NavigableMap': { methods: JAVA_NAVIGABLE_MAP },
        'SortedSet': { methods: JAVA_SORTED_SET },
        'NavigableSet': { methods: JAVA_NAVIGABLE_SET },
        'Entry': {
            methods: ['getKey', 'getValue', 'setValue'],
            staticMethods: ['comparingByKey', 'comparingByValue', 'copyOf'],
            hidden: true // Map.Entry
        },
        'Iterator': { methods: ['hasNext', 'next', 'remove', 'forEachRemaining'] },
        'ListIterator': {
            methods: ['hasNext', 'next', 'remove', 'hasPrevious', 'previous', 'nextIndex', 'previousIndex', 'set', 'add']
        },
        'BitSet': {
            methods: ['set', 'clear', 'flip', 'get', 'and', 'or', 'xor', 'andNot', 'intersects', 'cardinality',
                      'nextSetBit', 'nextClearBit', 'previousSetBit', 'previousClearBit', 'length', 'isEmpty',
                      'size', 'clone', 'toLongArray', 'toByteArray', 'stream'],
            staticMethods: ['valueOf']
        },
        'Comparator': {
            methods: ['compare', 'reversed', 'thenComparing', 'thenComparingInt', 'thenComparingLong', 'thenComparingDouble'],
            staticMethods: ['naturalOrder', 'reverseOrder', 'comparing', 'comparingInt', 'comparingLong',
                            'comparingDouble', 'nullsFirst', 'nullsLast']
        },
        'Arrays': {
            staticMethods: ['sort', 'parallelSort', 'binarySearch', 'fill', 'copyOf', 'copyOfRange', 'asList',
                            'stream', 'setAll', 'parallelSetAll', 'parallelPrefix', 'equals', 'deepEquals',
                            'compare', 'compareUnsigned', 'mismatch', 'hashCode', 'deepHashCode', 'toString', 'deepToString']
        },
        'Collections': {
            staticMethods: ['sort', 'binarySearch', 'reverse', 'reverseOrder', 'swap', 'shuffle', 'rotate',
                            'min', 'max', 'frequency', 'fill', 'copy', 'addAll', 'replaceAll', 'disjoint',
                            'nCopies', 'emptyList', 'emptySet', 'emptyMap', 'singleton', 'singletonList', 'singletonMap',
                            'unmodifiableList', 'unmodifiableMap', 'unmodifiableSet']
        },
        'System': { staticMethods: ['arraycopy', 'currentTimeMillis', 'nanoTime'], staticFields: ['out', 'err'] },
        'PrintStream': { methods: ['print', 'println', 'printf', 'format'], hidden: true },

        // Numbers, bit manipulation and characters
        'Math': {
            staticMethods: ['max', 'min', 'abs', 'pow', 'sqrt', 'cbrt', 'ceil', 'floor', 'round', 'floorDiv',
                            'floorMod', 'ceilDiv', 'ceilMod', 'clamp', 'log', 'log10', 'exp', 'hypot', 'signum',
                            'addExact', 'subtractExact', 'multiplyExact', 'toIntExact', 'random', 'sin', 'cos', 'atan2'],
            staticFields: ['PI', 'E', 'TAU']
        },
        'Integer': {
            methods: JAVA_NUMBER, staticFields: JAVA_INTEGER_FIELDS,
            staticMethods: [...JAVA_INTEGER_UTILS, 'parseInt', 'parseUnsignedInt', 'toUnsignedLong']
        },
        'Long': {
            methods: JAVA_NUMBER, staticFields: JAVA_INTEGER_FIELDS,
            staticMethods: [...JAVA_INTEGER_UTILS, 'parseLong', 'parseUnsignedLong']
        },
        'Double': {
            methods: [...JAVA_NUMBER, 'isNaN', 'isInfinite'],
            staticMethods: ['parseDouble', 'valueOf', 'compare', 'max', 'min', 'sum', 'isNaN', 'isFinite', 'isInfinite', 'toString'],
            staticFields: [...JAVA_INTEGER_FIELDS, 'NaN', 'POSITIVE_INFINITY', 'NEGATIVE_INFINITY']
        },
        'Character': {
            methods: ['charValue', 'compareTo', 'equals', 'toString'],
            staticMethods: ['isDigit', 'isLetter', 'isLetterOrDigit', 'isUpperCase', 'isLowerCase', 'isWhitespace',
                            'isAlphabetic', 'toUpperCase', 'toLowerCase', 'getNumericValue', 'digit', 'forDigit',
                            'compare', 'valueOf', 'toString', 'toChars'],
            staticFields: ['MIN_VALUE', 'MAX_VALUE']
        },
        'BigInteger': {
            methods: [...JAVA_NUMBER, 'add', 'subtract', 'multiply', 'divide', 'remainder', 'mod', 'modPow',
                      'modInverse', 'pow', 'sqrt', 'gcd', 'abs', 'negate', 'signum', 'min', 'max', 'bitCount',
                      'bitLength', 'testBit', 'shiftLeft', 'shiftRight', 'and', 'or', 'xor', 'not', 'isProbablePrime'],
            staticMethods: ['valueOf'], staticFields: ['ZERO', 'ONE', 'TWO', 'TEN']
        },

        // Stream pipelines used for sorting, grouping and reductions
        'Stream': {
            methods: [...JAVA_STREAM, 'toList', 'mapToInt', 'mapToLong', 'mapToDouble', 'flatMapToInt'],
            staticMethods: [...JAVA_STREAM_FACTORIES, 'ofNullable']
        },
        'IntStream': {
            methods: [...JAVA_NUMBER_STREAM, 'mapToLong', 'mapToDouble', 'asLongStream', 'asDoubleStream'],
            staticMethods: [...JAVA_STREAM_FACTORIES, 'range', 'rangeClosed']
        },
        'LongStream': {
            methods: [...JAVA_NUMBER_STREAM, 'mapToInt', 'mapToDouble', 'asDoubleStream'],
            staticMethods: [...JAVA_STREAM_FACTORIES, 'range', 'rangeClosed']
        },
        'DoubleStream': { methods: [...JAVA_NUMBER_STREAM, 'mapToInt', 'mapToLong'], staticMethods: JAVA_STREAM_FACTORIES },
        'Collectors': {
            staticMethods: ['toList', 'toSet', 'toMap', 'toCollection', 'joining', 'counting', 'groupingBy',
                            'mapping', 'partitioningBy', 'summingInt', 'summingLong', 'maxBy', 'minBy']
        },
        'Optional': {
            methods: [...JAVA_OPTIONAL, 'get', 'map', 'flatMap', 'filter'], staticMethods: ['of', 'ofNullable', 'empty']
        },
        'OptionalInt': { methods: [...JAVA_OPTIONAL, 'getAsInt'], staticMethods: ['of', 'empty'] },
        'OptionalLong': { methods: [...JAVA_OPTIONAL, 'getAsLong'], staticMethods: ['of', 'empty'] },
        'OptionalDouble': { methods: [...JAVA_OPTIONAL, 'getAsDouble'], staticMethods: ['of', 'empty'] },
        'array': {
            fields: ['length'],
            methods: ['clone'],
            signatures: {
                'clone': { params: [], ret: 'array' }
            },
            hidden: true
        },
        'TreeNode': {
            fields: ['val', 'left', 'right'],
            signatures: {}
        },
        'ListNode': {
            fields: ['val', 'next'],
            signatures: {}
        }
    };

    JAVA_API.StringBuffer = JAVA_API.StringBuilder;

    // --- Java Snippets ---
    const JAVA_SNIPPETS = [
        {
            label: 'for',
            snippet: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t${0}\n}',
            detail: 'For loop (index-based)'
        },
        {
            label: 'for-each',
            snippet: 'for (${1:Type} ${2:x} : ${3:collection}) {\n\t${0}\n}',
            detail: 'Enhanced for-each loop'
        },
        {
            label: 'while',
            snippet: 'while (${1:condition}) {\n\t${0}\n}',
            detail: 'While loop'
        },
        {
            label: 'if',
            snippet: 'if (${1:condition}) {\n\t${0}\n}',
            detail: 'If statement'
        },
        {
            label: 'dfs',
            snippet: 'private void dfs(int ${1:u}, boolean[] visited, List<Integer>[] adj) {\n\tif (visited[${1:u}]) return;\n\tvisited[${1:u}] = true;\n\tfor (int ${2:v} : adj[${1:u}]) {\n\t\tdfs(${2:v}, visited, adj);\n\t}\n}',
            detail: 'DFS Template'
        },
        {
            label: 'bfs',
            snippet: 'Queue<Integer> q = new LinkedList<>();\nq.offer(${1:start});\nvisited[${1:start}] = true;\nwhile (!q.isEmpty()) {\n\tint ${2:u} = q.poll();\n\t${0}\n\tfor (int ${3:v} : adj[${2:u}]) {\n\t\tif (!visited[${3:v}]) {\n\t\t\tvisited[${3:v}] = true;\n\t\t\tq.offer(${3:v});\n\t\t}\n\t}\n}',
            detail: 'BFS Template'
        },
        {
            label: 'binary_search',
            snippet: 'int l = 0, r = ${1:n} - 1;\nwhile (l <= r) {\n\tint mid = l + (r - l) / 2;\n\tif (${2:check}(mid)) {\n\t\tl = mid + 1;\n\t} else {\n\t\tr = mid - 1;\n\t}\n}',
            detail: 'Binary Search Template'
        },
        {
            label: 'sort',
            snippet: 'Arrays.sort(${1:arr});',
            detail: 'Sort array ascending'
        },
        {
            label: 'sort-cmp',
            snippet: 'Arrays.sort(${1:arr}, (a, b) -> ${2:Integer.compare(a, b)});',
            detail: 'Sort with comparator'
        },
        {
            label: 'sort-list',
            snippet: 'Collections.sort(${1:list});',
            detail: 'Sort List'
        },
        {
            label: 'sout',
            snippet: 'System.out.println(${1:msg});',
            detail: 'Print to stdout'
        }
    ];

    // --- Java Keywords ---
    const JAVA_KEYWORDS = ['return', 'break', 'continue', 'true', 'false', 'null',
        'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default',
        'class', 'interface', 'enum', 'record', 'var', 'instanceof', 'extends', 'implements', 'yield',
        'public', 'private', 'protected', 'static', 'final', 'abstract',
        'new', 'this', 'super', 'throws', 'try', 'catch', 'finally', 'void',
        'int', 'long', 'double', 'float', 'char', 'boolean', 'byte', 'short'];

    // --- Python Built-in Type Methods ---
    const PYTHON_API = {
        'list': {
            methods: ['append', 'extend', 'insert', 'remove', 'pop', 'clear', 'index',
                      'count', 'sort', 'reverse', 'copy'],
            signatures: {
                'append':  { params: ['object'], ret: 'None' },
                'extend':  { params: ['iterable'], ret: 'None' },
                'insert':  { params: ['index', 'object'], ret: 'None' },
                'remove':  { params: ['object'], ret: 'None' },
                'pop':     { params: ['index=-1'], ret: 'object' },
                'clear':   { params: [], ret: 'None' },
                'index':   { params: ['object', 'start=0', 'stop=len(list)'], ret: 'int' },
                'count':   { params: ['object'], ret: 'int' },
                'sort':    { params: ['key=None', 'reverse=False'], ret: 'None' },
                'reverse': { params: [], ret: 'None' },
                'copy':    { params: [], ret: 'list' }
            }
        },
        'dict': {
            methods: ['get', 'keys', 'values', 'items', 'pop', 'popitem', 'update',
                      'clear', 'copy', 'setdefault', 'fromkeys'],
            signatures: {
                'get':       { params: ['key', 'default=None'], ret: 'value' },
                'keys':      { params: [], ret: 'dict_keys' },
                'values':    { params: [], ret: 'dict_values' },
                'items':     { params: [], ret: 'dict_items' },
                'pop':       { params: ['key', 'default'], ret: 'value' },
                'popitem':   { params: [], ret: 'tuple' },
                'update':    { params: ['other_dict'], ret: 'None' },
                'clear':     { params: [], ret: 'None' },
                'setdefault':{ params: ['key', 'default=None'], ret: 'value' }
            }
        },
        'set': {
            methods: ['add', 'remove', 'discard', 'pop', 'clear', 'copy', 'union',
                      'intersection', 'difference', 'symmetric_difference', 'issubset',
                      'issuperset', 'isdisjoint', 'update', 'intersection_update',
                      'difference_update', 'symmetric_difference_update'],
            signatures: {
                'add':       { params: ['element'], ret: 'None' },
                'remove':    { params: ['element'], ret: 'None' },
                'discard':   { params: ['element'], ret: 'None' },
                'pop':       { params: [], ret: 'element' },
                'union':     { params: ['*others'], ret: 'set' },
                'intersection': { params: ['*others'], ret: 'set' },
                'difference':   { params: ['*others'], ret: 'set' },
                'issubset':     { params: ['other'], ret: 'bool' }
            }
        },
        'str': {
            methods: ['strip', 'lstrip', 'rstrip', 'split', 'join', 'replace', 'find',
                      'rfind', 'index', 'rindex', 'count', 'startswith', 'endswith',
                      'lower', 'upper', 'capitalize', 'title', 'swapcase', 'isalpha',
                      'isdigit', 'isalnum', 'islower', 'isupper', 'isspace', 'format',
                      'encode', 'partition', 'rpartition', 'splitlines', 'zfill'],
            signatures: {
                'strip':     { params: ['chars=None'], ret: 'str' },
                'split':     { params: ['sep=None', 'maxsplit=-1'], ret: 'list' },
                'join':      { params: ['iterable'], ret: 'str' },
                'replace':   { params: ['old', 'new', 'count=-1'], ret: 'str' },
                'find':      { params: ['sub', 'start=0', 'end=len(str)'], ret: 'int' },
                'startswith':{ params: ['prefix', 'start=0', 'end=len(str)'], ret: 'bool' },
                'endswith':  { params: ['suffix', 'start=0', 'end=len(str)'], ret: 'bool' }
            }
        },
        'tuple': {
            methods: ['count', 'index'],
            signatures: {
                'count': { params: ['value'], ret: 'int' },
                'index': { params: ['value', 'start=0', 'end=len(tuple)'], ret: 'int' }
            }
        },
        'deque': {
            methods: ['append', 'appendleft', 'pop', 'popleft', 'extend', 'extendleft',
                      'rotate', 'clear', 'copy', 'count', 'index', 'remove', 'reverse'],
            signatures: {
                'append':     { params: ['x'], ret: 'None' },
                'appendleft': { params: ['x'], ret: 'None' },
                'pop':        { params: [], ret: 'element' },
                'popleft':    { params: [], ret: 'element' },
                'rotate':     { params: ['n=1'], ret: 'None' }
            }
        },
        'TreeNode': {
            methods: ['val', 'left', 'right'],
            signatures: {}
        },
        'ListNode': {
            methods: ['val', 'next'],
            signatures: {}
        }
    };

    // --- Python Snippets ---
    const PYTHON_SNIPPETS = [
        {
            label: 'for-range',
            snippet: 'for ${1:i} in range(${2:n}):\n\t${0}',
            detail: 'For loop with range()'
        },
        {
            label: 'for-each',
            snippet: 'for ${1:x} in ${2:iterable}:\n\t${0}',
            detail: 'For-each loop'
        },
        {
            label: 'for-enumerate',
            snippet: 'for ${1:i}, ${2:x} in enumerate(${3:iterable}):\n\t${0}',
            detail: 'For loop with index'
        },
        {
            label: 'for-zip',
            snippet: 'for ${1:a}, ${2:b} in zip(${3:list1}, ${4:list2}):\n\t${0}',
            detail: 'Parallel iteration with zip'
        },
        {
            label: 'while',
            snippet: 'while ${1:condition}:\n\t${0}',
            detail: 'While loop'
        },
        {
            label: 'if',
            snippet: 'if ${1:condition}:\n\t${0}',
            detail: 'If statement'
        },
        {
            label: 'if-else',
            snippet: 'if ${1:condition}:\n\t${0}\nelse:\n\t',
            detail: 'If-else statement'
        },
        {
            label: 'dfs',
            snippet: 'def dfs(${1:u}):\n\tif ${1:u} == ${2:target}:\n\t\treturn\n\tvisited.add(${1:u})\n\tfor ${3:v} in adj[${1:u}]:\n\t\tif ${3:v} not in visited:\n\t\t\tdfs(${3:v})',
            detail: 'DFS Template (recursive)'
        },
        {
            label: 'bfs',
            snippet: 'from collections import deque\nq = deque([${1:start}])\nvisited = set([${1:start}])\nwhile q:\n\t${2:u} = q.popleft()\n\t${0}\n\tfor ${3:v} in adj[${2:u}]:\n\t\tif ${3:v} not in visited:\n\t\t\tvisited.add(${3:v})\n\t\t\tq.append(${3:v})',
            detail: 'BFS Template'
        },
        {
            label: 'binary_search',
            snippet: 'l, r = 0, ${1:n} - 1\nwhile l <= r:\n\tmid = l + (r - l) // 2\n\tif ${2:check}(mid):\n\t\tl = mid + 1\n\telse:\n\t\tr = mid - 1',
            detail: 'Binary Search Template'
        },
        {
            label: 'sort',
            snippet: '${1:arr}.sort()',
            detail: 'Sort in place'
        },
        {
            label: 'sort-key',
            snippet: '${1:arr}.sort(key=lambda x: x${2:[0]})',
            detail: 'Sort with key function'
        },
        {
            label: 'sorted',
            snippet: 'sorted(${1:iterable}, key=lambda x: ${2:x})',
            detail: 'Return sorted copy'
        },
        {
            label: 'list-comp',
            snippet: '[${1:expr} for ${2:x} in ${3:iterable}]',
            detail: 'List comprehension'
        },
        {
            label: 'list-comp-if',
            snippet: '[${1:expr} for ${2:x} in ${3:iterable} if ${4:condition}]',
            detail: 'List comprehension with filter'
        },
        {
            label: 'dict-comp',
            snippet: '{${1:k}: ${2:v} for ${3:item} in ${4:iterable}}',
            detail: 'Dict comprehension'
        },
        {
            label: 'lambda',
            snippet: 'lambda ${1:x}: ${2:expr}',
            detail: 'Lambda function'
        },
        {
            label: 'defaultdict',
            snippet: 'from collections import defaultdict\n${1:d} = defaultdict(${2:list})',
            detail: 'Default dict import'
        },
        {
            label: 'Counter',
            snippet: 'from collections import Counter\n${1:cnt} = Counter(${2:iterable})',
            detail: 'Counter for frequency counting'
        },
        {
            label: 'print',
            snippet: 'print(${1:msg})',
            detail: 'Print to stdout'
        }
    ];

    // --- Python Keywords ---
    const PYTHON_KEYWORDS = ['return', 'break', 'continue', 'True', 'False', 'None',
        'if', 'else', 'elif', 'for', 'while', 'def', 'class', 'pass', 'yield',
        'import', 'from', 'as', 'with', 'try', 'except', 'finally', 'raise',
        'and', 'or', 'not', 'is', 'in', 'lambda', 'global', 'nonlocal', 'assert', 'del'];

    // --- Python Module Functions (not tied to a variable) ---
    const PYTHON_MODULE_FUNCTIONS = [
        { label: 'len', detail: 'Get length of container' },
        { label: 'range', detail: 'Generate number sequence' },
        { label: 'enumerate', detail: 'Iterate with index' },
        { label: 'zip', detail: 'Parallel iteration' },
        { label: 'map', detail: 'Apply function to iterable' },
        { label: 'filter', detail: 'Filter iterable by predicate' },
        { label: 'sum', detail: 'Sum of elements' },
        { label: 'max', detail: 'Maximum element' },
        { label: 'min', detail: 'Minimum element' },
        { label: 'abs', detail: 'Absolute value' },
        { label: 'sorted', detail: 'Return sorted list' },
        { label: 'reversed', detail: 'Return reversed iterator' },
        { label: 'any', detail: 'True if any element is truthy' },
        { label: 'all', detail: 'True if all elements are truthy' },
        { label: 'isinstance', detail: 'Check instance type' },
        { label: 'chr', detail: 'Integer to character' },
        { label: 'ord', detail: 'Character to integer' },
        { label: 'int', detail: 'Convert to integer' },
        { label: 'str', detail: 'Convert to string' },
        { label: 'float', detail: 'Convert to float' },
        { label: 'list', detail: 'Convert to list' },
        { label: 'set', detail: 'Convert to set' },
        { label: 'dict', detail: 'Create dictionary' },
        { label: 'tuple', detail: 'Create tuple' }
    ];

    // ============================================================
    //  SECTION 2: Utility Functions
    // ============================================================

    function normalizeType(rawType) {
        if (!rawType) return '';
        let t = rawType.trim();
        // Remove leading qualifiers
        t = t.replace(/^(?:(?:const|static|unsigned|signed|volatile|final)\s+)+/, '');
        // Remove pointers and references
        t = t.replace(/[&*]+/g, '').trim();
        // Remove trailing const qualifier
        t = t.replace(/\s+const$/, '').trim();
        // Remove array brackets: e.g. "int[]" -> "int"
        t = t.replace(/\[\s*\]/g, '');
        // Extract template base name and remove namespace/package qualifiers.
        const genericStart = t.indexOf('<');
        if (genericStart !== -1) t = t.substring(0, genericStart).trim();
        const qualifiedParts = t.split(/::|\./);
        return qualifiedParts[qualifiedParts.length - 1].trim();
    }

    function splitTopLevel(text, delimiter) {
        const parts = [];
        let start = 0;
        let angleDepth = 0;
        let squareDepth = 0;
        let roundDepth = 0;
        let curlyDepth = 0;
        let quote = '';
        let escaped = false;

        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (quote) {
                if (escaped) {
                    escaped = false;
                } else if (ch === '\\') {
                    escaped = true;
                } else if (ch === quote) {
                    quote = '';
                }
                continue;
            }
            if (ch === '"' || ch === "'") {
                quote = ch;
                continue;
            }

            if (ch === '<') angleDepth++;
            else if (ch === '>' && angleDepth > 0) angleDepth--;
            else if (ch === '[') squareDepth++;
            else if (ch === ']' && squareDepth > 0) squareDepth--;
            else if (ch === '(') roundDepth++;
            else if (ch === ')' && roundDepth > 0) roundDepth--;
            else if (ch === '{') curlyDepth++;
            else if (ch === '}' && curlyDepth > 0) curlyDepth--;
            else if (ch === delimiter && angleDepth === 0 && squareDepth === 0 &&
                     roundDepth === 0 && curlyDepth === 0) {
                parts.push(text.substring(start, i).trim());
                start = i + 1;
            }
        }

        parts.push(text.substring(start).trim());
        return parts;
    }

    function findTopLevelChar(text, target) {
        let angleDepth = 0;
        let squareDepth = 0;
        let roundDepth = 0;
        let curlyDepth = 0;
        let quote = '';
        let escaped = false;

        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (quote) {
                if (escaped) {
                    escaped = false;
                } else if (ch === '\\') {
                    escaped = true;
                } else if (ch === quote) {
                    quote = '';
                }
                continue;
            }
            if (ch === '"' || ch === "'") {
                quote = ch;
                continue;
            }

            if (ch === '<') angleDepth++;
            else if (ch === '>' && angleDepth > 0) angleDepth--;
            else if (ch === '[') squareDepth++;
            else if (ch === ']' && squareDepth > 0) squareDepth--;
            else if (ch === '(') roundDepth++;
            else if (ch === ')' && roundDepth > 0) roundDepth--;
            else if (ch === '{') curlyDepth++;
            else if (ch === '}' && curlyDepth > 0) curlyDepth--;
            else if (ch === target && angleDepth === 0 && squareDepth === 0 &&
                     roundDepth === 0 && curlyDepth === 0) {
                return i;
            }
        }

        return -1;
    }

    function normalizeJavaType(rawType) {
        if (!rawType) return '';
        const compact = rawType.replace(/\s+/g, ' ').trim();
        // Only an outer dimension makes this an array. PriorityQueue<int[]> is a heap.
        if (/\]$|\.\.\.$/.test(compact)) return 'array';

        const base = normalizeType(compact);
        const aliases = {
            'ConcurrentHashMap': 'Map',
            'WeakHashMap': 'Map',
            'CopyOnWriteArrayList': 'List',
            'Vector': 'List'
        };
        return aliases[base] || base;
    }

    function normalizePythonType(rawType) {
        if (!rawType) return '';
        let t = rawType.trim()
            .replace(/^['"]|['"]$/g, '')
            .replace(/\btyping(?:_extensions)?\./g, '')
            .replace(/\bcollections\.abc\./g, '')
            .replace(/\bcollections\./g, '');

        const unionParts = splitTopLevel(t, '|');
        if (unionParts.length > 1) {
            for (const part of unionParts) {
                const normalized = normalizePythonType(part);
                if (PYTHON_API[normalized]) return normalized;
            }
        }

        const bracketStart = t.indexOf('[');
        if (bracketStart !== -1 && t.endsWith(']')) {
            const wrapper = t.substring(0, bracketStart).trim();
            const inner = t.substring(bracketStart + 1, t.length - 1);
            if (/^(Optional|Union|Annotated)$/.test(wrapper)) {
                for (const part of splitTopLevel(inner, ',')) {
                    const normalized = normalizePythonType(part);
                    if (PYTHON_API[normalized]) return normalized;
                }
            }
            t = wrapper;
        }

        const base = t.split('.').pop().trim();
        const aliases = {
            'List': 'list',
            'MutableSequence': 'list',
            'Dict': 'dict',
            'Mapping': 'dict',
            'MutableMapping': 'dict',
            'DefaultDict': 'dict',
            'OrderedDict': 'dict',
            'Counter': 'dict',
            'Set': 'set',
            'MutableSet': 'set',
            'Tuple': 'tuple',
            'Deque': 'deque',
            'Text': 'str'
        };
        return aliases[base] || base;
    }

    function debounce(fn, ms) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), ms);
        };
    }

    function getRange(position, word) {
        return {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
        };
    }

    const EDITOR_SUGGEST_OPTIONS = {
        suggestOnTriggerCharacters: true,
        quickSuggestions: {
            comments: 'off',
            strings: 'off',
            other: 'on'
        },
        wordBasedSuggestions: 'off',
        suggest: {
            showWords: false
        }
    };

    const LANGUAGE_IDS = {
        cpp: ['cpp', 'c++', 'cplusplus'],
        java: ['java'],
        python: ['python', 'python3']
    };

    const IDENTIFIER_TRIGGER_CHARACTERS =
        'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_'.split('');

    function configureEditorSuggestions(editor) {
        editor.updateOptions(EDITOR_SUGGEST_OPTIONS);
    }

    function registerCompletionProvider(monaco, languageIds, provider) {
        for (const languageId of languageIds) {
            monaco.languages.registerCompletionItemProvider(languageId, provider);
        }
    }

    function isModelLanguage(model, languageIds) {
        return model && languageIds.includes(model.getLanguageId());
    }

    // ============================================================
    //  SECTION 3: Variable Type Extraction
    // ============================================================

    const KEYWORD_BLOCKLIST = new Set([
        'return', 'class', 'struct', 'if', 'else', 'while', 'for', 'do',
        'switch', 'case', 'default', 'public', 'private', 'protected',
        'new', 'delete', 'try', 'catch', 'throw', 'throws', 'finally',
        'const', 'static', 'void', 'int', 'long', 'double', 'float',
        'char', 'bool', 'boolean', 'String', 'auto', 'short', 'byte',
        'sizeof', 'typeof', 'true', 'false', 'null', 'nullptr', 'None',
        'True', 'False', 'and', 'or', 'not', 'is', 'in', 'import', 'from',
        'def', 'class', 'pass', 'continue', 'break', 'yield', 'with', 'as'
    ]);

    function buildCppVarTable(code, model, position) {
        const varTable = new Map();
        // Match: [const/static] Type<...> *& varName [= init] or constructor Type var(args)
        const re = /(?:(?:const|static|unsigned|signed)\s+)*(?:unsigned\s+)?([a-zA-Z_]\w*(?:\s*<[^>]*>)?)\s*[*&]*\s+([a-zA-Z_]\w*)\s*(?:\[[^\]]*\])?\s*(?:=|;|,|\)|\{|\(|)/g;

        const RETURN_TYPE_RE = /^(void|int|long|double|float|char|bool|auto|short|unsigned|signed|long\s+long)$/;

        let m;
        while ((m = re.exec(code)) !== null) {
            const rawType = m[1].trim();
            const name = m[2];
            if (KEYWORD_BLOCKLIST.has(name)) continue;

            // ctor-call detection: if match ends with '(' and type is a simple
            // return-type keyword, it's likely a function definition — skip it.
            // Template types ending with '(' (e.g. "vector<int> sum(") are kept.
            if (rawType.indexOf('<') === -1 && m[0].endsWith('(') && RETURN_TYPE_RE.test(rawType)) continue;
            varTable.set(name, {
                type: rawType,
                normalizedType: normalizeType(rawType)
            });
        }

        // Parse function parameters
        const paramsRe = /\(([^)]*)\)/g;
        let pm;
        const codeUpToCursor = getCodeUpToCursor(code, model, position);
        while ((pm = paramsRe.exec(codeUpToCursor)) !== null) {
            const params = pm[1].split(',');
            for (const param of params) {
                const parts = param.trim().split(/\s+/);
                if (parts.length >= 2) {
                    const pName = parts[parts.length - 1].replace(/[*&]/g, '');
                    if (pName && !KEYWORD_BLOCKLIST.has(pName) && !varTable.has(pName)) {
                        const pType = parts.slice(0, -1).join(' ');
                        varTable.set(pName, {
                            type: pType.trim(),
                            normalizedType: normalizeType(pType)
                        });
                    }
                }
            }
        }

        return varTable;
    }

    // Track common return types for chained completions and var initializers.
    function javaTypeArguments(type) {
        const start = type.indexOf('<');
        return start < 0 ? [] : splitTopLevel(type.slice(start + 1, type.lastIndexOf('>')), ',');
    }

    function javaElementType(type) {
        if (normalizeJavaType(type) === 'array') return type.replace(/(?:\[[^\]]*\]|\.\.\.)\s*$/, '').trim();
        return javaTypeArguments(type)[0];
    }

    function javaFactoryType(base, member, args, varTable) {
        if (base === 'Arrays') {
            if (member === 'asList') return 'List';
            const input = varTable.get(args.split(',')[0].trim())?.type;
            if (member === 'copyOf' || member === 'copyOfRange') return input || 'array';
            if (member === 'stream') {
                const element = input && javaElementType(input);
                return ({ int: 'IntStream', long: 'LongStream', double: 'DoubleStream' })[element]
                    || javaContainer('Stream', element);
            }
        }
        if (base === 'Collections') {
            if (member === 'reverseOrder') return 'Comparator';
            if (member === 'nCopies' || member.endsWith('List')) return 'List';
            if (member === 'singleton' || member.endsWith('Set')) return 'Set';
            if (member.endsWith('Map')) return 'Map';
        }
        if (base === 'Map' && member === 'entry') return 'Entry';
        if (base === 'Entry' && member.startsWith('comparing')) return 'Comparator';
        if (base === 'Comparator' || base === 'String' || base.endsWith('Stream')) return base;
        if (['of', 'ofNullable', 'ofEntries', 'empty', 'copyOf', 'valueOf'].includes(member)) return base;
        if (member.startsWith('new')) return member.slice(3);
    }

    function javaContainer(name, element) {
        return element ? name + '<' + element + '>' : name;
    }

    function javaStreamResult(base, member, args, element) {
        if (['sorted', 'distinct', 'filter', 'limit', 'skip', 'peek', 'takeWhile', 'dropWhile'].includes(member)) {
            return javaContainer(base, element);
        }
        if (member === 'map' || member === 'flatMap') return base;
        if (member === 'boxed') return { IntStream: 'Stream<Integer>', LongStream: 'Stream<Long>', DoubleStream: 'Stream<Double>' }[base];
        if (member === 'mapToObj') return 'Stream';
        if (member === 'mapToInt' || member === 'flatMapToInt') return 'IntStream';
        if (member === 'mapToLong' || member === 'asLongStream') return 'LongStream';
        if (member === 'mapToDouble' || member === 'asDoubleStream') return 'DoubleStream';
        if (member === 'collect' && args.startsWith('Collectors.toSet(')) return javaContainer('Set', element);
        if (member === 'toList' || (member === 'collect' && args.startsWith('Collectors.toList('))) {
            return javaContainer('List', element);
        }
        if (member === 'average') return 'OptionalDouble';
        if (['min', 'max', 'findFirst', 'findAny'].includes(member)) {
            return javaContainer('Optional' + base.replace('Stream', ''), element);
        }
    }

    function javaMemberType(receiver, member, args, varTable) {
        const { type, isStatic } = receiver;
        const base = normalizeJavaType(type);
        const api = JAVA_API[base];
        if (!api) return;
        if (args === null) {
            if (isStatic && base === 'System' && api.staticFields.includes(member)) return 'PrintStream';
            if (isStatic && base === 'BigInteger' && api.staticFields.includes(member)) return base;
            if (!isStatic && base === 'TreeNode' && (member === 'left' || member === 'right')) return base;
            if (!isStatic && base === 'ListNode' && member === 'next') return base;
            return;
        }
        const methods = isStatic ? api.staticMethods : api.methods;
        if (!methods?.includes(member)) return;
        if (member === 'toString' || member === 'deepToString') return 'String';
        if (isStatic) return javaFactoryType(base, member, args, varTable);

        const [key, value] = javaTypeArguments(type);
        if (base.endsWith('Map')) {
            const entry = key && value ? 'Entry<' + key + ', ' + value + '>' : 'Entry';
            if (['get', 'getOrDefault', 'compute', 'computeIfAbsent', 'computeIfPresent', 'merge'].includes(member)) return value;
            if (member === 'entrySet') return javaContainer('Set', entry);
            if (member === 'keySet') return javaContainer('Set', key);
            if (member === 'values') return javaContainer('Collection', value);
            if (member === 'sequencedEntrySet') return javaContainer('SequencedSet', entry);
            if (member === 'sequencedKeySet') return javaContainer('SequencedSet', key);
            if (member === 'sequencedValues') return javaContainer('SequencedCollection', value);
            if (member.endsWith('Entry')) return entry;
            if (member.endsWith('Key') && member !== 'containsKey') return key;
        }
        if (base === 'Entry') return member === 'getKey' ? key : value;
        if (member === 'iterator' || member === 'descendingIterator') return javaContainer('Iterator', key);
        if (member === 'listIterator') return javaContainer('ListIterator', key);
        if (member === 'subList') return javaContainer('List', key);
        if (member === 'reversed') {
            if (base === 'ArrayList' || base === 'Stack') return javaContainer('List', key);
            if (base === 'LinkedHashMap') return type.replace('LinkedHashMap', 'SequencedMap');
            if (base === 'LinkedHashSet') return javaContainer('SequencedSet', key);
            return type;
        }
        if (member === 'toArray') return 'array';
        if (base.endsWith('Stream')) return javaStreamResult(base, member, args, key);
        if (member === 'chars' || member === 'codePoints') return 'IntStream';
        if (member === 'stream') {
            if (base === 'BitSet' || base === 'OptionalInt') return 'IntStream';
            if (base === 'OptionalLong') return 'LongStream';
            if (base === 'OptionalDouble') return 'DoubleStream';
            return javaContainer('Stream', key);
        }
        if (['next', 'get', 'getFirst', 'getLast', 'peek', 'peekFirst', 'peekLast', 'poll', 'pollFirst',
             'pollLast', 'pop', 'removeFirst', 'removeLast', 'first', 'last', 'floor', 'ceiling', 'higher', 'lower'].includes(member)) return key;
        if (member === 'toCharArray') return 'char[]';
        if (member === 'split') return 'String[]';
        if (member === 'lines') return 'Stream<String>';
        if (member === 'substring') return 'String';
        if (member === 'clone') return type;
        if (base === 'String' && /^(replace|trim|strip|toLowerCase|toUpperCase|repeat|concat|formatted)/.test(member)) return base;
        if ((base === 'StringBuilder' || base === 'StringBuffer') && /^(append|insert|delete|replace|reverse|repeat)/.test(member)) return base;
        if (base === 'Comparator' && member.startsWith('thenComparing')) return base;
        if (base === 'BigInteger' && !JAVA_NUMBER.includes(member)
            && !['signum', 'bitCount', 'bitLength', 'testBit', 'isProbablePrime'].includes(member)) return base;
    }

    // Ignore declarations in comments and delimiters inside string/char arguments.
    function maskJavaLiterals(code) {
        return code.replace(/\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|"""[\s\S]*?"""|"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'/g,
            token => token.startsWith('/') ? ' ' : token[0] + token[0]);
    }

    // Read just the expression ending at the cursor, skipping balanced calls and subscripts.
    function resolveJavaReceiver(text, varTable, depth = 0) {
        if (depth > 12) return null;
        text = text.trimEnd();
        if (text.endsWith('"')) return { type: 'String' };
        const close = text.slice(-1);
        let args = null;
        if (close === ')' || close === ']') {
            const open = close === ')' ? '(' : '[';
            let i = text.length - 1;
            let level = 1;
            while (i > 0 && level) {
                const ch = text[--i];
                if (ch === close) level++;
                if (ch === open) level--;
            }
            if (level) return null;
            const left = text.slice(0, i).trimEnd();
            if (close === ']') {
                const array = resolveJavaReceiver(left, varTable, depth + 1);
                if (!array || normalizeJavaType(array.type) !== 'array') return null;
                return { type: javaElementType(array.type) };
            }
            args = text.slice(i + 1, -1).trim();
            text = left;
            const constructed = text.match(/\bnew\s+([\w$.]+(?:\s*<[^;(){}]*>)?)$/);
            if (constructed) return { type: constructed[1] };
        }

        const match = text.match(/[\w$]+$/);
        if (!match) return null;
        const name = match[0];
        const left = text.slice(0, match.index).trimEnd();
        if (left.endsWith('.') && !/\b(?:this|java\.(?:lang|util|util\.stream|math))\.$/.test(left)) {
            const receiver = resolveJavaReceiver(left.slice(0, -1), varTable, depth + 1);
            if (!receiver) return null;
            if (receiver.isStatic && JAVA_API[receiver.type]?.nestedTypes?.includes(name)) {
                return { type: name, isStatic: true };
            }
            const type = javaMemberType(receiver, name, args, varTable);
            return type ? { type } : null;
        }
        if (args !== null) return null;
        if (varTable.has(name)) return varTable.get(name);
        if (Object.hasOwn(JAVA_API, name)) return { type: name, isStatic: true };
        return null;
    }

    function buildJavaVarTable(code) {
        const varTable = new Map();
        const addVariable = (name, type) => {
            if (!type || KEYWORD_BLOCKLIST.has(name)) return;
            const normalizedType = normalizeJavaType(type);
            varTable.set(name, { type, normalizedType });
        };
        // Lazy generic matching keeps adjacent parameters separate, even with nested types.
        const re = /\b([a-zA-Z_$][\w$]*(?:\s*\.\s*[a-zA-Z_$][\w$]*)*(?:\s*<[^;=(){}]+?>)?(?:\s*\[\s*\])*(?:\s*\.\.\.)?)\s+([a-zA-Z_$][\w$]*)\s*(?==|;|,|\)|:)/g;
        let m;
        while ((m = re.exec(code)) !== null) {
            const type = m[1].trim();
            const base = normalizeJavaType(type);
            if (base === 'array' || /^(?:byte|short|int|long|float|double|boolean|char)$/.test(base) || /^[A-Z_$]/.test(base)) {
                addVariable(m[2], type);
            }
        }

        // Keep the declared interface for e.g. Queue<Integer> q = new LinkedList<>().
        const constructorRe = /\b([\w$]+)\s*=\s*new\s+([\w$.]+(?:\s*<[^;(){}]*>)?(?:\s*\[[^\]]*\])*)/g;
        while ((m = constructorRe.exec(code)) !== null) {
            if (!varTable.has(m[1])) addVariable(m[1], m[2].trim());
        }
        const inferred = /\bvar\s+([\w$]+)\s*([=:])\s*([^;{}\n]+)/g;
        while ((m = inferred.exec(code)) !== null) {
            const [, name, operator, expression] = m;
            const forEach = operator === ':';
            const end = forEach ? expression.lastIndexOf(')') : expression.length;
            if (end < 0) continue;
            const receiver = resolveJavaReceiver(expression.slice(0, end), varTable);
            if (!receiver || receiver.isStatic) continue;
            addVariable(name, forEach ? javaElementType(receiver.type) : receiver.type);
        }
        return varTable;
    }

    function buildPythonVarTable(code, model, position) {
        const varTable = new Map();

        const addVariable = (name, rawType) => {
            name = name.replace(/^\*+/, '').trim();
            const normalizedType = normalizePythonType(rawType);
            if (!name || KEYWORD_BLOCKLIST.has(name) || !normalizedType) return;
            varTable.set(name, {
                type: rawType,
                normalizedType: normalizedType
            });
        };

        const inferPythonExpressionType = (expression) => {
            const expr = expression.trim();
            if (!expr) return '';
            if (expr.startsWith('[')) return 'list';
            if (expr.startsWith('{')) {
                const close = expr.lastIndexOf('}');
                const content = close > 0 ? expr.substring(1, close) : expr.substring(1);
                if (!content.trim()) return 'dict';
                return findTopLevelChar(content, ':') !== -1 ? 'dict' : 'set';
            }
            if (expr.startsWith('(')) {
                const close = expr.lastIndexOf(')');
                const content = close > 0 ? expr.substring(1, close) : expr.substring(1);
                if (!content.trim() || findTopLevelChar(content, ',') !== -1) return 'tuple';
            }
            if (/^(?:[rubfRUBF]*)(?:'''|"""|'|")/.test(expr)) return 'str';

            const constructor = /^(?:(?:collections|typing)\s*\.\s*)?([a-zA-Z_]\w*)\s*\(/.exec(expr);
            if (constructor) {
                const aliases = {
                    'list': 'list',
                    'dict': 'dict',
                    'defaultdict': 'dict',
                    'OrderedDict': 'dict',
                    'Counter': 'dict',
                    'set': 'set',
                    'tuple': 'tuple',
                    'deque': 'deque',
                    'str': 'str'
                };
                return aliases[constructor[1]] || '';
            }
            return '';
        };

        // Function parameters are the main source of types in LeetCode templates:
        // def twoSum(self, nums: List[int], target: int) -> List[int]:
        const defRe = /\bdef\s+[a-zA-Z_]\w*\s*\(/g;
        let m;
        while ((m = defRe.exec(code)) !== null) {
            const openIndex = code.indexOf('(', m.index);
            let depth = 0;
            let closeIndex = -1;
            let quote = '';
            let escaped = false;
            for (let i = openIndex; i < code.length; i++) {
                const ch = code[i];
                if (quote) {
                    if (escaped) escaped = false;
                    else if (ch === '\\') escaped = true;
                    else if (ch === quote) quote = '';
                    continue;
                }
                if (ch === '"' || ch === "'") {
                    quote = ch;
                    continue;
                }
                if (ch === '(') depth++;
                else if (ch === ')' && --depth === 0) {
                    closeIndex = i;
                    break;
                }
            }
            if (closeIndex === -1) continue;

            const paramsText = code.substring(openIndex + 1, closeIndex);
            for (const rawParam of splitTopLevel(paramsText, ',')) {
                const param = rawParam.trim();
                if (!param || param === '/' || param === '*') continue;
                const colonIndex = findTopLevelChar(param, ':');
                const equalsIndex = findTopLevelChar(param, '=');
                const nameEnd = colonIndex !== -1 ? colonIndex :
                    (equalsIndex !== -1 ? equalsIndex : param.length);
                const name = param.substring(0, nameEnd).replace(/^\*+/, '').trim();

                if (colonIndex !== -1) {
                    const typeEnd = equalsIndex !== -1 && equalsIndex > colonIndex ? equalsIndex : param.length;
                    addVariable(name, param.substring(colonIndex + 1, typeEnd).trim());
                } else if (equalsIndex !== -1) {
                    const inferredType = inferPythonExpressionType(param.substring(equalsIndex + 1));
                    if (inferredType) addVariable(name, inferredType);
                }
            }
            defRe.lastIndex = closeIndex + 1;
        }

        // Annotated assignments outside function signatures.
        const hintRe = /^\s*(?:self\.)?([a-zA-Z_]\w*)\s*:\s*(.+?)(?:\s*=\s*.+)?\s*$/gm;
        while ((m = hintRe.exec(code)) !== null) {
            let rawType = m[2].trim();
            const equalsIndex = findTopLevelChar(rawType, '=');
            if (equalsIndex !== -1) rawType = rawType.substring(0, equalsIndex).trim();
            addVariable(m[1], rawType);
        }

        // Infer common built-in containers from assignments and comprehensions.
        const assignmentRe = /^\s*(?:self\.)?([a-zA-Z_]\w*)\s*=\s*(.+)$/gm;
        while ((m = assignmentRe.exec(code)) !== null) {
            const name = m[1];
            if (KEYWORD_BLOCKLIST.has(name) || varTable.has(name)) continue;
            const inferredType = inferPythonExpressionType(m[2]);
            if (inferredType) {
                addVariable(name, inferredType);
            }
        }

        return varTable;
    }

    function getCodeUpToCursor(code, model, position) {
        const lines = code.split('\n');
        const prevLines = lines.slice(0, position.lineNumber - 1);
        const curLine = lines[position.lineNumber - 1];
        const curLineUpToCursor = curLine ? curLine.substring(0, position.column - 1) : '';
        return prevLines.concat(curLineUpToCursor).join('\n');
    }

    // ============================================================
    //  SECTION 4: Monaco Instance Acquisition
    // ============================================================

    function getMonaco() {
        return new Promise((resolve) => {
            // Fast path: already available
            if (unsafeWindow.monaco && unsafeWindow.monaco.editor && unsafeWindow.monaco.editor.getModels) {
                resolve(unsafeWindow.monaco);
                return;
            }

            let attempts = 0;
            const maxAttempts = 150; // 30 seconds at 200ms intervals

            const interval = setInterval(() => {
                attempts++;
                if (unsafeWindow.monaco && unsafeWindow.monaco.editor && unsafeWindow.monaco.editor.getModels) {
                    clearInterval(interval);
                    resolve(unsafeWindow.monaco);
                    return;
                }
                if (attempts >= maxAttempts) {
                    clearInterval(interval);
                    console.warn('[LeetFill] Monaco editor not found after', maxAttempts * 200, 'ms. Giving up.');
                    resolve(null);
                }
            }, 200);
        });
    }

    // ============================================================
    //  SECTION 5: Suggestion Factories
    // ============================================================

    function makeMemberSuggestions(typeName, typeInfo, monaco, range, prefix = '') {
        const suggestions = [];
        const seen = new Set();
        const methods = Array.isArray(typeInfo && typeInfo.methods) ? typeInfo.methods : [];

        for (const entry of methods) {
            if (typeof entry !== 'string') continue;
            // Keep one method per completion item even if an API entry is
            // accidentally written as a comma/dunhao-separated string.
            const names = entry.split(/[、,，]/);
            for (const rawName of names) {
                const name = rawName.trim();
                if (!name || !name.startsWith(prefix) || seen.has(name)) continue;
                seen.add(name);
                suggestions.push({
                    label: name,
                    kind: monaco.languages.CompletionItemKind.Method,
                    insertText: name,
                    filterText: name,
                    detail: `${typeName} member`,
                    sortText: '00_' + name,
                    range: range
                });
            }
        }

        return suggestions;
    }

    function makeJavaMemberSuggestions(receiver, monaco, range, prefix) {
        if (!receiver) return [];
        const type = normalizeJavaType(receiver.type);
        const api = JAVA_API[type];
        if (!api) return [];
        const kinds = monaco.languages.CompletionItemKind;
        const groups = receiver.isStatic
            ? [[api.staticMethods, kinds.Method], [api.staticFields, kinds.Constant], [api.nestedTypes, kinds.Class]]
            : [[api.methods, kinds.Method], [api.fields, kinds.Field]];
        const suggestions = [];
        for (const [members, kind] of groups) {
            for (const name of members || []) {
                if (!name.startsWith(prefix)) continue;
                suggestions.push({
                    label: name, kind, insertText: name, filterText: name, range,
                    detail: type + '.' + name, sortText: '00_' + name
                });
            }
        }
        return suggestions;
    }

    function makeSnippetSuggestions(snippets, monaco, range) {
        return snippets.map(s => ({
            label: s.label,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: s.snippet,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: s.detail || '',
            sortText: '10_' + s.label,
            range: range
        }));
    }

    function makeVariableSuggestions(varTable, monaco, range) {
        const suggestions = [];
        varTable.forEach((info, name) => {
            suggestions.push({
                label: name,
                kind: monaco.languages.CompletionItemKind.Variable,
                detail: info.type,
                insertText: name,
                sortText: '20_' + name,
                range: range
            });
        });
        return suggestions;
    }

    function makeTypeSuggestions(apiDict, monaco, range) {
        return Object.keys(apiDict).filter(name => !apiDict[name].hidden).map(name => ({
            label: name,
            kind: monaco.languages.CompletionItemKind.Class,
            insertText: name,
            sortText: '30_' + name,
            range: range
        }));
    }

    // ============================================================
    //  SECTION 6: Completion Providers (per language)
    // ============================================================

    function registerCppCompletion(monaco) {
        const indexByModel = new WeakMap();

        const buildIndex = (model) => {
            try {
                const code = model.getValue();
                const varTable = buildCppVarTable(code, model, { lineNumber: 99999, column: 1 });
                // Extract function/method names: "word(" patterns, excluding keywords
                const funcSet = new Set();
                const funcRe = /\b([a-zA-Z_]\w*)\s*\(/g;
                let m;
                while ((m = funcRe.exec(code)) !== null) {
                    const name = m[1];
                    if (!KEYWORD_BLOCKLIST.has(name) && !CPP_API[name]) {
                        funcSet.add(name);
                    }
                }
                const index = {
                    varTable: varTable,
                    funcSet: funcSet,
                    version: model.getVersionId ? model.getVersionId() : code
                };
                indexByModel.set(model, index);
                return index;
            } catch (e) { /* ignore parse errors during live editing */ }
            return { varTable: new Map(), funcSet: new Set(), version: null };
        };

        const debouncedBuild = debounce(buildIndex, 200);
        const watchedModels = new WeakSet();

        const watchModel = (model) => {
            if (watchedModels.has(model) || !model.onDidChangeContent) return;
            watchedModels.add(model);
            model.onDidChangeContent(() => debouncedBuild(model));
        };

        const getIndex = (model, forceFresh = false) => {
            watchModel(model);
            const version = model.getVersionId ? model.getVersionId() : model.getValue();
            const current = indexByModel.get(model);
            if (!current || (forceFresh && current.version !== version)) return buildIndex(model);
            return current;
        };

        const completionProvider = {
            triggerCharacters: ['.', '>', ':', '<', '"', ...IDENTIFIER_TRIGGER_CHARACTERS],
            provideCompletionItems: (model, position) => {
                try {
                    let { varTable, funcSet } = getIndex(model);
                    const word = model.getWordUntilPosition(position);
                    const range = getRange(position, word);

                    const textUntil = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    // --- #include header completion ---
                    const includeMatch = textUntil.trim().match(/#include\s*([<"])([^>"]*)$/);
                    if (includeMatch) {
                        const quote = includeMatch[1];
                        const prefix = includeMatch[2] ? includeMatch[2].toLowerCase() : '';
                        const closeChar = quote === '<' ? '>' : '"';
                        const suggestions = CPP_HEADERS
                            .filter(h => h.label.toLowerCase().startsWith(prefix))
                            .map(h => ({
                                label: h.label,
                                kind: monaco.languages.CompletionItemKind.Module,
                                insertText: h.label + closeChar,
                                detail: h.detail,
                                sortText: '00_' + h.label,
                                range: range
                            }));
                        return { suggestions };
                    }

                    // --- Member access: var. / var->, including a typed prefix ---
                    const memberMatch = textUntil.trim().match(/([a-zA-Z_]\w*)\s*(?:\.|->)\s*([a-zA-Z_]\w*)?$/);
                    if (memberMatch) {
                        ({ varTable } = getIndex(model, true));
                        const varName = memberMatch[1];
                        const memberPrefix = memberMatch[2] || '';
                        const varInfo = varTable.get(varName);
                        if (varInfo) {
                            const api = CPP_API[varInfo.normalizedType];
                            if (api && api.methods) {
                                return { suggestions: makeMemberSuggestions(varInfo.normalizedType, api, monaco, range, memberPrefix) };
                            }
                        }
                        const knownType = CPP_API[varName];
                        if (knownType) {
                            return { suggestions: makeMemberSuggestions(varName, knownType, monaco, range, memberPrefix) };
                        }
                        return { suggestions: [] };
                    }

                    // --- Scope access: std:: ---
                    const scopeMatch = textUntil.trim().match(/([a-zA-Z_]\w*)::$/);
                    if (scopeMatch) {
                        if (scopeMatch[1] === 'std') {
                            return {
                                suggestions: CPP_UTIL_FUNCTIONS.map(f => ({
                                    label: f,
                                    kind: monaco.languages.CompletionItemKind.Function,
                                    insertText: f,
                                    sortText: '05_' + f,
                                    range: range
                                }))
                            };
                        }
                        return { suggestions: [] };
                    }

                    // --- Global suggestions ---
                    const suggestions = [];
                    const seen = new Set();
                    for (const kw of CPP_KEYWORDS) {
                        if (!seen.has(kw)) {
                            suggestions.push({ label: kw, kind: monaco.languages.CompletionItemKind.Keyword, insertText: kw, sortText: '00_' + kw, range: range });
                            seen.add(kw);
                        }
                    }
                    for (const fn of funcSet) {
                        if (!seen.has(fn)) {
                            suggestions.push({ label: fn, kind: monaco.languages.CompletionItemKind.Function, insertText: fn, sortText: '05_' + fn, range: range });
                            seen.add(fn);
                        }
                    }
                    for (const s of makeVariableSuggestions(varTable, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeSnippetSuggestions(CPP_SNIPPETS, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeTypeSuggestions(CPP_API, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    return { suggestions };
                } catch (e) {
                    return { suggestions: [] };
                }
            }
        };
        registerCompletionProvider(monaco, LANGUAGE_IDS.cpp, completionProvider);

        const initModel = () => {
            const models = monaco.editor.getModels();
            for (const model of models) {
                if (isModelLanguage(model, LANGUAGE_IDS.cpp)) {
                    buildIndex(model);
                    watchModel(model);
                }
            }
        };

        // Wire model change listener to rebuild index
        monaco.editor.onDidCreateEditor((editor) => {
            setTimeout(() => {
                const model = editor.getModel();
                if (isModelLanguage(model, LANGUAGE_IDS.cpp)) {
                    buildIndex(model);
                    watchModel(model);
                }
            }, 300);
        });

        initModel();
    }

    function registerJavaCompletion(monaco) {
        const indexByModel = new WeakMap();

        const buildIndex = (model) => {
            try {
                const code = model.getValue();
                const varTable = buildJavaVarTable(maskJavaLiterals(code));
                const funcSet = new Set();
                const funcRe = /\b([a-zA-Z_]\w*)\s*\(/g;
                let m;
                while ((m = funcRe.exec(code)) !== null) {
                    const name = m[1];
                    if (!KEYWORD_BLOCKLIST.has(name) && !JAVA_API[name]) {
                        funcSet.add(name);
                    }
                }
                const index = {
                    varTable: varTable,
                    funcSet: funcSet,
                    version: model.getVersionId ? model.getVersionId() : code
                };
                indexByModel.set(model, index);
                return index;
            } catch (e) {}
            return { varTable: new Map(), funcSet: new Set(), version: null };
        };

        const debouncedBuild = debounce(buildIndex, 200);
        const watchedModels = new WeakSet();

        const watchModel = (model) => {
            if (watchedModels.has(model) || !model.onDidChangeContent) return;
            watchedModels.add(model);
            model.onDidChangeContent(() => debouncedBuild(model));
        };

        const getIndex = (model, forceFresh = false) => {
            watchModel(model);
            const version = model.getVersionId ? model.getVersionId() : model.getValue();
            const current = indexByModel.get(model);
            if (!current || (forceFresh && current.version !== version)) return buildIndex(model);
            return current;
        };

        const completionProvider = {
            triggerCharacters: ['.', ...IDENTIFIER_TRIGGER_CHARACTERS],
            provideCompletionItems: (model, position) => {
                try {
                    let { varTable, funcSet } = getIndex(model);
                    const word = model.getWordUntilPosition(position);
                    const range = getRange(position, word);

                    const textUntil = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    const memberMatch = textUntil.match(/\.\s*([\w$]*)$/);
                    if (memberMatch) {
                        ({ varTable } = getIndex(model, true));
                        let expression = textUntil.slice(0, memberMatch.index);
                        // Read earlier lines only for a continuation of a chain.
                        if (position.lineNumber > 1 && /^\s*(?:\.|$)/.test(expression)) {
                            expression = model.getValueInRange({
                                startLineNumber: Math.max(1, position.lineNumber - 8), startColumn: 1,
                                endLineNumber: position.lineNumber, endColumn: memberMatch.index + 1
                            });
                        }
                        const receiver = resolveJavaReceiver(maskJavaLiterals(expression), varTable);
                        return { suggestions: makeJavaMemberSuggestions(receiver, monaco, range, memberMatch[1]) };
                    }

                    // Global suggestions
                    const suggestions = [];
                    const seen = new Set();

                    for (const kw of JAVA_KEYWORDS) {
                        if (!seen.has(kw)) {
                            suggestions.push({ label: kw, kind: monaco.languages.CompletionItemKind.Keyword, insertText: kw, sortText: '00_' + kw, range: range });
                            seen.add(kw);
                        }
                    }
                    for (const fn of funcSet) {
                        if (!seen.has(fn)) {
                            suggestions.push({ label: fn, kind: monaco.languages.CompletionItemKind.Function, insertText: fn, sortText: '05_' + fn, range: range });
                            seen.add(fn);
                        }
                    }
                    for (const s of makeVariableSuggestions(varTable, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeSnippetSuggestions(JAVA_SNIPPETS, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeTypeSuggestions(JAVA_API, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }

                    return { suggestions };
                } catch (e) {
                    return { suggestions: [] };
                }
            }
        };
        registerCompletionProvider(monaco, LANGUAGE_IDS.java, completionProvider);

        monaco.editor.onDidCreateEditor((editor) => {
            setTimeout(() => {
                const model = editor.getModel();
                if (isModelLanguage(model, LANGUAGE_IDS.java)) {
                    buildIndex(model);
                    watchModel(model);
                }
            }, 300);
        });

        const models = monaco.editor.getModels();
        for (const model of models) {
            if (isModelLanguage(model, LANGUAGE_IDS.java)) {
                buildIndex(model);
                watchModel(model);
            }
        }
    }

    function registerPythonCompletion(monaco) {
        const indexByModel = new WeakMap();

        const buildIndex = (model) => {
            try {
                const code = model.getValue();
                const varTable = buildPythonVarTable(code, model, { lineNumber: 99999, column: 1 });
                const funcSet = new Set();
                // Python: def name( and name( patterns
                const funcRe = /\b(?:def\s+)?([a-zA-Z_]\w*)\s*\(/g;
                let m;
                while ((m = funcRe.exec(code)) !== null) {
                    const name = m[1];
                    if (!KEYWORD_BLOCKLIST.has(name) && !PYTHON_API[name]) {
                        funcSet.add(name);
                    }
                }
                const index = {
                    varTable: varTable,
                    funcSet: funcSet,
                    version: model.getVersionId ? model.getVersionId() : code
                };
                indexByModel.set(model, index);
                return index;
            } catch (e) {}
            return { varTable: new Map(), funcSet: new Set(), version: null };
        };

        const debouncedBuild = debounce(buildIndex, 200);
        const watchedModels = new WeakSet();

        const watchModel = (model) => {
            if (watchedModels.has(model) || !model.onDidChangeContent) return;
            watchedModels.add(model);
            model.onDidChangeContent(() => debouncedBuild(model));
        };

        const getIndex = (model, forceFresh = false) => {
            watchModel(model);
            const version = model.getVersionId ? model.getVersionId() : model.getValue();
            const current = indexByModel.get(model);
            if (!current || (forceFresh && current.version !== version)) return buildIndex(model);
            return current;
        };

        const completionProvider = {
            triggerCharacters: ['.', ...IDENTIFIER_TRIGGER_CHARACTERS],
            provideCompletionItems: (model, position) => {
                try {
                    let { varTable, funcSet } = getIndex(model);
                    const word = model.getWordUntilPosition(position);
                    const range = getRange(position, word);

                    const textUntil = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    const memberMatch = textUntil.trim().match(/([a-zA-Z_]\w*)\.\s*([a-zA-Z_]\w*)?$/);
                    if (memberMatch) {
                        ({ varTable } = getIndex(model, true));
                        const varName = memberMatch[1];
                        const memberPrefix = memberMatch[2] || '';
                        const varInfo = varTable.get(varName);
                        if (varInfo) {
                            const api = PYTHON_API[varInfo.normalizedType];
                            if (api && api.methods) {
                                return { suggestions: makeMemberSuggestions(varInfo.normalizedType, api, monaco, range, memberPrefix) };
                            }
                        }
                        const knownType = PYTHON_API[varName];
                        if (knownType) {
                            return { suggestions: makeMemberSuggestions(varName, knownType, monaco, range, memberPrefix) };
                        }
                        return { suggestions: [] };
                    }

                    // Global suggestions
                    const suggestions = [];
                    const seen = new Set();

                    for (const kw of PYTHON_KEYWORDS) {
                        if (!seen.has(kw)) {
                            suggestions.push({ label: kw, kind: monaco.languages.CompletionItemKind.Keyword, insertText: kw, sortText: '00_' + kw, range: range });
                            seen.add(kw);
                        }
                    }
                    for (const fn of funcSet) {
                        if (!seen.has(fn)) {
                            suggestions.push({ label: fn, kind: monaco.languages.CompletionItemKind.Function, insertText: fn, sortText: '05_' + fn, range: range });
                            seen.add(fn);
                        }
                    }
                    for (const s of makeVariableSuggestions(varTable, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeSnippetSuggestions(PYTHON_SNIPPETS, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeTypeSuggestions(PYTHON_API, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const f of PYTHON_MODULE_FUNCTIONS) {
                        if (!seen.has(f.label)) {
                            suggestions.push({
                                label: f.label,
                                kind: monaco.languages.CompletionItemKind.Function,
                                detail: f.detail,
                                insertText: f.label,
                                sortText: '15_' + f.label,
                                range: range
                            });
                            seen.add(f.label);
                        }
                    }

                    return { suggestions };
                } catch (e) {
                    return { suggestions: [] };
                }
            }
        };
        registerCompletionProvider(monaco, LANGUAGE_IDS.python, completionProvider);

        monaco.editor.onDidCreateEditor((editor) => {
            setTimeout(() => {
                const model = editor.getModel();
                if (isModelLanguage(model, LANGUAGE_IDS.python)) {
                    buildIndex(model);
                    watchModel(model);
                }
            }, 300);
        });

        const models = monaco.editor.getModels();
        for (const model of models) {
            if (isModelLanguage(model, LANGUAGE_IDS.python)) {
                buildIndex(model);
                watchModel(model);
            }
        }
    }

    // ============================================================
    //  SECTION 7: Hover Provider
    // ============================================================

    function registerHoverProviders(monaco) {
        const languages = ['cpp', 'java', 'python'];
        const apis = { cpp: CPP_API, java: JAVA_API, python: PYTHON_API };

        for (const lang of languages) {
            monaco.languages.registerHoverProvider(lang, {
                provideHover: (model, position) => {
                    try {
                        const word = model.getWordAtPosition(position);
                        if (!word) return null;

                        // Check API dictionaries for this word
                        const api = apis[lang];
                        if (api && api[word.word]) {
                            const info = api[word.word];
                            const methods = lang === 'java'
                                ? [...new Set([...(info.staticFields || []), ...(info.nestedTypes || []),
                                    ...(info.staticMethods || []), ...(info.fields || []), ...(info.methods || [])])]
                                : info.methods || [];
                            const methodList = methods.slice(0, 15)
                                .map(method => `- \`${method}\``)
                                .join('\n');
                            const more = methods.length > 15 ?
                                `\n\n_${methods.length - 15} more methods_` : '';
                            return {
                                range: {
                                    startLineNumber: position.lineNumber,
                                    startColumn: word.startColumn,
                                    endLineNumber: position.lineNumber,
                                    endColumn: word.endColumn
                                },
                                contents: [
                                    { value: `**${word.word}** — ${lang} type` },
                                    { value: methodList + more }
                                ]
                            };
                        }
                    } catch (_) {}
                    return null;
                }
            });
        }
    }

    // ============================================================
    //  SECTION 8: Signature Help Provider
    // ============================================================

    function registerSignatureProviders(monaco) {
        // C++ Signature Help
        monaco.languages.registerSignatureHelpProvider('cpp', {
            signatureHelpTriggerCharacters: ['(', ','],
            provideSignatureHelp: (model, position) => {
                try {
                    const textUntil = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    // Find function name before the last (
                    const m = textUntil.match(/([a-zA-Z_]\w*)\s*\(([^)]*)$/);
                    if (!m) return null;

                    const funcName = m[1];

                    // Search through CPP_API for matching method signatures
                    for (const [typeName, typeInfo] of Object.entries(CPP_API)) {
                        if (typeInfo.signatures && typeInfo.signatures[funcName]) {
                            const sig = typeInfo.signatures[funcName];
                            return {
                                activeSignature: 0,
                                activeParameter: m[2].split(',').length - 1,
                                signatures: [{
                                    label: `${typeName}::${funcName}(${sig.params.join(', ')}) -> ${sig.ret}`,
                                    documentation: `${typeName} member function`,
                                    parameters: sig.params.map(p => ({ label: p }))
                                }]
                            };
                        }
                    }

                    // Check C++ utility functions
                    const utilSigs = {
                        'sort': { params: ['iterator first', 'iterator last', 'Compare comp = less<>()'], ret: 'void' },
                        'reverse': { params: ['iterator first', 'iterator last'], ret: 'void' },
                        'max': { params: ['const T& a', 'const T& b'], ret: 'const T&' },
                        'min': { params: ['const T& a', 'const T& b'], ret: 'const T&' },
                        'accumulate': { params: ['iterator first', 'iterator last', 'T init'], ret: 'T' },
                        'lower_bound': { params: ['iterator first', 'iterator last', 'const T& value'], ret: 'iterator' },
                        'upper_bound': { params: ['iterator first', 'iterator last', 'const T& value'], ret: 'iterator' },
                        'find': { params: ['iterator first', 'iterator last', 'const T& value'], ret: 'iterator' },
                        'swap': { params: ['T& a', 'T& b'], ret: 'void' },
                        'memset': { params: ['void* ptr', 'int value', 'size_t num'], ret: 'void*' }
                    };

                    if (utilSigs[funcName]) {
                        const sig = utilSigs[funcName];
                        return {
                            activeSignature: 0,
                            activeParameter: m[2].split(',').length - 1,
                            signatures: [{
                                label: `${funcName}(${sig.params.join(', ')}) -> ${sig.ret}`,
                                parameters: sig.params.map(p => ({ label: p }))
                            }]
                        };
                    }
                } catch (_) {}
                return null;
            }
        });

        // Python Signature Help
        monaco.languages.registerSignatureHelpProvider('python', {
            signatureHelpTriggerCharacters: ['(', ','],
            provideSignatureHelp: (model, position) => {
                try {
                    const textUntil = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    const m = textUntil.match(/([a-zA-Z_]\w*)\s*\(([^)]*)$/);
                    if (!m) return null;

                    const funcName = m[1];

                    for (const [typeName, typeInfo] of Object.entries(PYTHON_API)) {
                        if (typeInfo.signatures && typeInfo.signatures[funcName]) {
                            const sig = typeInfo.signatures[funcName];
                            return {
                                activeSignature: 0,
                                activeParameter: m[2].split(',').length - 1,
                                signatures: [{
                                    label: `${typeName}.${funcName}(${sig.params.join(', ')}) -> ${sig.ret}`,
                                    parameters: sig.params.map(p => ({ label: p }))
                                }]
                            };
                        }
                    }

                    // Python builtins
                    const builtinSigs = {
                        'len': { params: ['obj'], ret: 'int' },
                        'range': { params: ['start', 'stop', 'step=1'], ret: 'range' },
                        'enumerate': { params: ['iterable', 'start=0'], ret: 'enumerate' },
                        'zip': { params: ['*iterables'], ret: 'zip' },
                        'sum': { params: ['iterable', 'start=0'], ret: 'number' },
                        'sorted': { params: ['iterable', 'key=None', 'reverse=False'], ret: 'list' },
                        'max': { params: ['iterable', 'key=None'], ret: 'element' },
                        'min': { params: ['iterable', 'key=None'], ret: 'element' },
                        'print': { params: ['*objects', 'sep=" "', 'end="\\n"'], ret: 'None' }
                    };

                    if (builtinSigs[funcName]) {
                        const sig = builtinSigs[funcName];
                        return {
                            activeSignature: 0,
                            activeParameter: m[2].split(',').length - 1,
                            signatures: [{
                                label: `${funcName}(${sig.params.join(', ')}) -> ${sig.ret}`,
                                parameters: sig.params.map(p => ({ label: p }))
                            }]
                        };
                    }
                } catch (_) {}
                return null;
            }
        });
    }

    // ============================================================
    //  SECTION 9: Chinese Punctuation Diagnostics
    // ============================================================

    // Full-width ASCII punctuation has a direct NFKC equivalent.
    const FULLWIDTH_PUNCTUATION = /[\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF5E]/;
    const CHINESE_PUNCTUATION = {
        '。': '.', '、': ',', '‘': "'", '’': "'", '“': '"', '”': '"',
        '【': '[', '】': ']', '〔': '[', '〕': ']', '《': '<', '》': '>', '〈': '<', '〉': '>',
        '「': '"', '」': '"', '『': '"', '』': '"', '—': '-', '…': '...', '·': '`', '￥': '$',
        '\u3000': ' '
    };

    function getPunctuationMarkers(monaco, model) {
        const code = model.getValue();
        if (!/[^\x00-\x7F]/.test(code)) return [];

        const python = isModelLanguage(model, LANGUAGE_IDS.python);
        const cpp = isModelLanguage(model, LANGUAGE_IDS.cpp);
        const markers = [];
        let quote = '';
        for (let i = 0; i < code.length; i++) {
            const ch = code[i];
            if (quote) {
                if (ch === '\\') {
                    i += code.startsWith('\r\n', i + 1) ? 2 : 1;
                } else if (code.startsWith(quote, i)) {
                    i += quote.length - 1;
                    quote = '';
                } else if (ch === '\n' && quote.length === 1) {
                    quote = ''; // Recover from an unfinished string on the previous line.
                }
                continue;
            }
            if (python ? ch === '#' : code.startsWith('//', i)) {
                i = code.indexOf('\n', i);
                if (i === -1) break;
                continue;
            }
            if (!python && code.startsWith('/*', i)) {
                const end = code.indexOf('*/', i + 2);
                if (end === -1) break;
                i = end + 1;
                continue;
            }
            if (cpp && code.startsWith('R"', i)) {
                const raw = /^R"([^\s()\\]{0,16})\(/.exec(code.slice(i, i + 19));
                if (raw) {
                    const delimiter = ')' + raw[1] + '"';
                    const end = code.indexOf(delimiter, i + raw[0].length);
                    if (end === -1) break;
                    i = end + delimiter.length - 1;
                    continue;
                }
            }
            if (ch === '"' || ch === "'") {
                // C++ permits digit separators such as 1'000.
                if (cpp && ch === "'" && /\d/.test(code[i - 1]) && /\d/.test(code[i + 1])) continue;
                const triple = !cpp && (python || ch === '"') && code.startsWith(ch.repeat(3), i);
                quote = triple ? ch.repeat(3) : ch;
                i += quote.length - 1;
                continue;
            }

            const replacement = FULLWIDTH_PUNCTUATION.test(ch) ? ch.normalize('NFKC') : CHINESE_PUNCTUATION[ch];
            if (!replacement) continue;
            const { lineNumber, column } = model.getPositionAt(i);
            markers.push({
                severity: monaco.MarkerSeverity.Error,
                source: 'LeetFill',
                message: ch === '\u3000' ? '请将全角空格改为半角空格。' : `中文标点「${ch}」应改为半角符号「${replacement}」。`,
                startLineNumber: lineNumber,
                endLineNumber: lineNumber,
                startColumn: column,
                endColumn: column + 1
            });
        }
        return markers;
    }

    function registerPunctuationDiagnostics(monaco) {
        const languages = new Set(Object.values(LANGUAGE_IDS).flat());
        const watchModel = (model) => {
            const update = () => {
                if (model.isDisposed()) return;
                const markers = languages.has(model.getLanguageId()) ? getPunctuationMarkers(monaco, model) : [];
                monaco.editor.setModelMarkers(model, 'leetfill-punctuation', markers);
            };
            model.onDidChangeContent(debounce(update, 150));
            model.onDidChangeLanguage(update);
            update();
        };
        monaco.editor.onDidCreateModel(watchModel);
        monaco.editor.getModels().forEach(watchModel);
    }

    // ============================================================
    //  SECTION 10: Bootstrap & Initialization
    // ============================================================

    async function init() {
        try {
            const monaco = await getMonaco();
            if (!monaco) {
                console.warn('[LeetFill] Could not find Monaco editor. Aborting.');
                return;
            }

            // Enable trigger characters globally for all editors
            monaco.editor.onDidCreateEditor((editor) => {
                setTimeout(() => {
                    try {
                        configureEditorSuggestions(editor);
                    } catch (e) {
                        console.warn('[LeetFill] Failed to update editor options:', e.message);
                    }
                }, 500);
            });

            // Also update existing editor(s)
            const models = monaco.editor.getModels();
            if (models.length > 0) {
                const editors = monaco.editor.getEditors ? monaco.editor.getEditors() : [];
                for (const editor of editors) {
                    try {
                        configureEditorSuggestions(editor);
                    } catch (_) {}
                }
            }

            // Register completion providers
            try { registerCppCompletion(monaco); } catch (e) {
                console.warn('[LeetFill] Failed to register C++ completion:', e.message);
            }
            try { registerJavaCompletion(monaco); } catch (e) {
                console.warn('[LeetFill] Failed to register Java completion:', e.message);
            }
            try { registerPythonCompletion(monaco); } catch (e) {
                console.warn('[LeetFill] Failed to register Python completion:', e.message);
            }

            // Register hover providers
            try { registerHoverProviders(monaco); } catch (e) {
                console.warn('[LeetFill] Failed to register hover providers:', e.message);
            }

            // Register signature help providers
            try { registerSignatureProviders(monaco); } catch (e) {
                console.warn('[LeetFill] Failed to register signature providers:', e.message);
            }

            try { registerPunctuationDiagnostics(monaco); } catch (e) {
                console.warn('[LeetFill] Failed to register punctuation diagnostics:', e.message);
            }

            console.log('%c[LeetFill] v1.0.7 %cC++ | Java 21 | Python — method completion, snippets, headers, signatures, punctuation diagnostics loaded.',
                'background:#1a1a2e;color:#e94560;padding:2px 6px;font-weight:bold',
                'color:#aaa');
        } catch (e) {
            console.error('[LeetFill] Initialization error:', e.message);
        }
    }

    // Start when page is ready
    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', () => setTimeout(init, 500));
    } else {
        setTimeout(init, 500);
    }

})();

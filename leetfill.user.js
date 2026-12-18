// ==UserScript==
// @name         LeetFill
// @namespace    https://github.com/Relilah-Wareen/LeetFill
// @version      1.0.10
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
    //  C++ and Python use separate method lists and signatures.
    //  Java uses method names as keys in the signature table.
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

    // Java 21. Each member maps to a return type and parameter list, or an array of overloads.
    // Completion names and signature hints share this table.
    const JAVA_COLLECTION = {
        add: 'boolean(E element)', remove: 'boolean(Object obj)', size: 'int()', isEmpty: 'boolean()',
        clear: 'void()', contains: 'boolean(Object obj)',
        toArray: ['T[](T[] a)', 'T[](IntFunction<T[]> generator)', 'Object[]()'], iterator: 'Iterator<E>()',
        addAll: 'boolean(Collection<? extends E> c)', removeAll: 'boolean(Collection<?> c)',
        removeIf: 'boolean(Predicate<? super E> filter)', retainAll: 'boolean(Collection<?> c)',
        containsAll: 'boolean(Collection<?> c)', forEach: 'void(Consumer<? super E> action)',
        stream: 'Stream<E>()', parallelStream: 'Stream<E>()'
    };
    const JAVA_ENDS = {
        getFirst: 'E()', getLast: 'E()', removeFirst: 'E()', removeLast: 'E()'
    };
    const JAVA_SEQUENCED = {
        ...JAVA_ENDS, addFirst: 'void(E element)', addLast: 'void(E element)'
    };
    const JAVA_LIST = {
        ...JAVA_COLLECTION, ...JAVA_SEQUENCED, add: ['boolean(E element)', 'void(int index, E element)'],
        remove: ['E(int index)', 'boolean(Object obj)'],
        addAll: ['boolean(int index, Collection<? extends E> c)', 'boolean(Collection<? extends E> c)'],
        reversed: 'List<E>()', get: 'E(int index)', set: 'E(int index, E element)', indexOf: 'int(Object obj)',
        lastIndexOf: 'int(Object obj)', subList: 'List<E>(int fromIndex, int toIndex)',
        listIterator: ['ListIterator<E>(int index)', 'ListIterator<E>()'], sort: 'void(Comparator<? super E> c)',
        replaceAll: 'void(UnaryOperator<E> operator)'
    };
    const JAVA_QUEUE = {
        ...JAVA_COLLECTION, remove: ['E()', 'boolean(Object obj)'], offer: 'boolean(E element)', poll: 'E()',
        peek: 'E()', element: 'E()'
    };
    const JAVA_DEQUE = {
        ...JAVA_QUEUE, ...JAVA_SEQUENCED, reversed: 'Deque<E>()', offerFirst: 'boolean(E element)',
        offerLast: 'boolean(E element)', pollFirst: 'E()', pollLast: 'E()', peekFirst: 'E()', peekLast: 'E()',
        push: 'void(E element)', pop: 'E()', removeFirstOccurrence: 'boolean(Object obj)',
        removeLastOccurrence: 'boolean(Object obj)', descendingIterator: 'Iterator<E>()'
    };
    const JAVA_MAP = {
        put: 'V(K key, V value)', get: 'V(Object key)',
        remove: ['V(Object key)', 'boolean(Object key, Object value)'], containsKey: 'boolean(Object key)',
        containsValue: 'boolean(Object value)', size: 'int()', isEmpty: 'boolean()', clear: 'void()',
        keySet: 'Set<K>()', values: 'Collection<V>()', entrySet: 'Set<Map.Entry<K, V>>()',
        getOrDefault: 'V(Object key, V defaultValue)', putIfAbsent: 'V(K key, V value)',
        putAll: 'void(Map<? extends K, ? extends V> m)',
        replace: ['boolean(K key, V oldValue, V newValue)', 'V(K key, V value)'],
        replaceAll: 'void(BiFunction<? super K, ? super V, ? extends V> function)',
        forEach: 'void(BiConsumer<? super K, ? super V> action)',
        computeIfAbsent: 'V(K key, Function<? super K, ? extends V> mappingFunction)',
        computeIfPresent: 'V(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction)',
        compute: 'V(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction)',
        merge: 'V(K key, V value, BiFunction<? super V, ? super V, ? extends V> remappingFunction)'
    };
    const JAVA_MAP_VIEWS = {
        firstEntry: 'Map.Entry<K, V>()', lastEntry: 'Map.Entry<K, V>()', pollFirstEntry: 'Map.Entry<K, V>()',
        pollLastEntry: 'Map.Entry<K, V>()', sequencedKeySet: 'SequencedSet<K>()',
        sequencedValues: 'SequencedCollection<V>()', sequencedEntrySet: 'SequencedSet<Map.Entry<K, V>>()'
    };
    const JAVA_SEQUENCED_MAP = {
        ...JAVA_MAP, ...JAVA_MAP_VIEWS, reversed: 'SequencedMap<K, V>()', putFirst: 'V(K key, V value)',
        putLast: 'V(K key, V value)'
    };
    // Sorted containers determine their own order. Positional insertion would throw.
    const JAVA_SORTED_MAP = {
        ...JAVA_MAP, ...JAVA_MAP_VIEWS, reversed: 'SortedMap<K, V>()', firstKey: 'K()', lastKey: 'K()',
        headMap: 'SortedMap<K, V>(K toKey)', tailMap: 'SortedMap<K, V>(K fromKey)',
        subMap: 'SortedMap<K, V>(K fromKey, K toKey)', comparator: 'Comparator<? super K>()'
    };
    const JAVA_NAVIGABLE_MAP = {
        ...JAVA_SORTED_MAP, reversed: 'NavigableMap<K, V>()',
        headMap: ['NavigableMap<K, V>(K toKey, boolean inclusive)', 'SortedMap<K, V>(K toKey)'],
        tailMap: ['NavigableMap<K, V>(K fromKey, boolean inclusive)', 'SortedMap<K, V>(K fromKey)'],
        subMap: [
            'NavigableMap<K, V>(K fromKey, boolean fromInclusive, K toKey, boolean toInclusive)',
            'SortedMap<K, V>(K fromKey, K toKey)'
        ],
        floorKey: 'K(K key)', ceilingKey: 'K(K key)', lowerKey: 'K(K key)', higherKey: 'K(K key)',
        floorEntry: 'Map.Entry<K, V>(K key)', ceilingEntry: 'Map.Entry<K, V>(K key)',
        lowerEntry: 'Map.Entry<K, V>(K key)', higherEntry: 'Map.Entry<K, V>(K key)',
        descendingMap: 'NavigableMap<K, V>()', navigableKeySet: 'NavigableSet<K>()',
        descendingKeySet: 'NavigableSet<K>()'
    };
    const JAVA_SORTED_SET = {
        ...JAVA_COLLECTION, ...JAVA_ENDS, reversed: 'SortedSet<E>()', first: 'E()', last: 'E()',
        headSet: 'SortedSet<E>(E toElement)', tailSet: 'SortedSet<E>(E fromElement)',
        subSet: 'SortedSet<E>(E fromElement, E toElement)', comparator: 'Comparator<? super E>()'
    };
    const JAVA_NAVIGABLE_SET = {
        ...JAVA_SORTED_SET, reversed: 'NavigableSet<E>()',
        headSet: ['NavigableSet<E>(E toElement, boolean inclusive)', 'SortedSet<E>(E toElement)'],
        tailSet: ['NavigableSet<E>(E fromElement, boolean inclusive)', 'SortedSet<E>(E fromElement)'],
        subSet: [
            'NavigableSet<E>(E fromElement, boolean fromInclusive, E toElement, boolean toInclusive)',
            'SortedSet<E>(E fromElement, E toElement)'
        ],
        floor: 'E(E e)', ceiling: 'E(E e)', higher: 'E(E e)', lower: 'E(E e)', pollFirst: 'E()', pollLast: 'E()',
        descendingSet: 'NavigableSet<E>()', descendingIterator: 'Iterator<E>()'
    };

    // Expand the primitive array overloads without listing every numeric type repeatedly.
    const JAVA_NUMERIC = ['int', 'long', 'double', 'char', 'byte', 'float', 'short'];
    const JAVA_PRIMITIVES = [...JAVA_NUMERIC, 'boolean'];
    function javaArraySignatures(types, ...patterns) {
        return types.flatMap(type => patterns.map(pattern => pattern.replaceAll('#', type)));
    }

    function javaMapFactories() {
        const params = [];
        return Array.from({ length: 11 }, (_, i) => {
            if (i) params.push('K k' + i, 'V v' + i);
            return 'Map<K, V>(' + params.join(', ') + ')';
        });
    }

    const JAVA_API = {
        ArrayList: {
            methods: { ...JAVA_LIST, ensureCapacity: 'void(int minCapacity)', trimToSize: 'void()' },
            constructors: ['()', '(int initialCapacity)', '(Collection<? extends E> c)']
        },
        LinkedList: {
            methods: {
                ...JAVA_DEQUE, ...JAVA_LIST, remove: ['E(int index)', 'boolean(Object obj)', 'E()'],
                reversed: 'LinkedList<E>()'
            },
            constructors: ['()', '(Collection<? extends E> c)']
        },
        HashMap: {
            methods: JAVA_MAP,
            staticMethods: { newHashMap: 'HashMap<K, V>(int numMappings)' },
            constructors: [
                '()', '(int initialCapacity)', '(Map<? extends K, ? extends V> m)',
                '(int initialCapacity, float loadFactor)'
            ]
        },
        HashSet: {
            methods: JAVA_COLLECTION,
            staticMethods: { newHashSet: 'HashSet<T>(int numElements)' },
            constructors: [
                '()', '(int initialCapacity)', '(Collection<? extends E> c)',
                '(int initialCapacity, float loadFactor)'
            ]
        },
        Stack: {
            methods: {
                ...JAVA_LIST, push: 'E(E item)', pop: 'E()', peek: 'E()', empty: 'boolean()',
                search: 'int(Object obj)'
            },
            constructors: '()'
        },
        Queue: { methods: JAVA_QUEUE },
        Deque: { methods: JAVA_DEQUE },
        PriorityQueue: {
            methods: { ...JAVA_QUEUE, comparator: 'Comparator<? super E>()' },
            constructors: [
                '()', '(int initialCapacity)', '(SortedSet<? extends E> c)', '(Collection<? extends E> c)',
                '(PriorityQueue<? extends E> c)', '(Comparator<? super E> comparator)',
                '(int initialCapacity, Comparator<? super E> comparator)'
            ]
        },
        TreeMap: {
            methods: JAVA_NAVIGABLE_MAP,
            constructors: [
                '()', '(SortedMap<K, ? extends V> m)', '(Map<? extends K, ? extends V> m)',
                '(Comparator<? super K> comparator)'
            ]
        },
        TreeSet: {
            methods: JAVA_NAVIGABLE_SET,
            constructors: ['()', '(SortedSet<E> s)', '(Collection<? extends E> c)', '(Comparator<? super E> comparator)']
        },
        String: {
            methods: {
                length: 'int()', charAt: 'char(int index)',
                substring: ['String(int beginIndex)', 'String(int beginIndex, int endIndex)'],
                indexOf: [
                    'int(int ch)', 'int(int ch, int fromIndex)', 'int(int ch, int beginIndex, int endIndex)',
                    'int(String str)', 'int(String str, int fromIndex)',
                    'int(String str, int beginIndex, int endIndex)'
                ],
                lastIndexOf: [
                    'int(int ch)', 'int(int ch, int fromIndex)', 'int(String str)',
                    'int(String str, int fromIndex)'
                ],
                contains: 'boolean(CharSequence s)',
                startsWith: ['boolean(String prefix, int toffset)', 'boolean(String prefix)'],
                endsWith: 'boolean(String suffix)',
                replace: ['String(char oldChar, char newChar)', 'String(CharSequence target, CharSequence replacement)'],
                replaceAll: 'String(String regex, String replacement)',
                replaceFirst: 'String(String regex, String replacement)',
                split: ['String[](String regex, int limit)', 'String[](String regex)'], trim: 'String()',
                toLowerCase: ['String(Locale locale)', 'String()'],
                toUpperCase: ['String(Locale locale)', 'String()'], toCharArray: 'char[]()',
                equals: 'boolean(Object anObject)', equalsIgnoreCase: 'boolean(String anotherString)',
                compareTo: 'int(String anotherString)', isEmpty: 'boolean()', isBlank: 'boolean()',
                matches: 'boolean(String regex)', repeat: 'String(int count)', strip: 'String()',
                stripLeading: 'String()', stripTrailing: 'String()', concat: 'String(String str)',
                chars: 'IntStream()', codePoints: 'IntStream()', codePointAt: 'int(int index)',
                getChars: 'void(int srcBegin, int srcEnd, char[] dst, int dstBegin)', lines: 'Stream<String>()',
                formatted: 'String(Object... args)'
            },
            staticMethods: {
                valueOf: [
                    'String(int i)', 'String(Object obj)', 'String(char[] data)',
                    'String(char[] data, int offset, int count)', 'String(boolean b)', 'String(char c)',
                    'String(long l)', 'String(float f)', 'String(double d)'
                ],
                join: [
                    'String(CharSequence delimiter, CharSequence... elements)',
                    'String(CharSequence delimiter, Iterable<? extends CharSequence> elements)'
                ],
                format: ['String(String format, Object... args)', 'String(Locale l, String format, Object... args)'],
                copyValueOf: ['String(char[] data, int offset, int count)', 'String(char[] data)']
            },
            constructors: [
                '()', '(char[] value)', '(byte[] bytes)', '(String original)', '(StringBuffer buffer)',
                '(StringBuilder builder)', '(byte[] bytes, Charset charset)',
                '(byte[] bytes, String charsetName)', '(char[] value, int offset, int count)',
                '(byte[] bytes, int offset, int length)', '(int[] codePoints, int offset, int count)',
                '(byte[] bytes, int offset, int length, Charset charset)',
                '(byte[] bytes, int offset, int length, String charsetName)'
            ]
        },
        List: {
            methods: JAVA_LIST,
            staticMethods: { of: 'List<E>(E... elements)', copyOf: 'List<E>(Collection<? extends E> coll)' }
        },
        Map: {
            methods: JAVA_MAP,
            staticMethods: {
                of: javaMapFactories(), ofEntries: 'Map<K, V>(Map.Entry<? extends K, ? extends V>... entries)',
                entry: 'Entry<K, V>(K k, V v)', copyOf: 'Map<K, V>(Map<? extends K, ? extends V> map)'
            },
            nestedTypes: ['Entry']
        },
        Set: {
            methods: JAVA_COLLECTION,
            staticMethods: { of: 'Set<E>(E... elements)', copyOf: 'Set<E>(Collection<? extends E> coll)' }
        },
        StringBuilder: {
            methods: {
                append: [
                    'StringBuilder(String str)', 'StringBuilder(int i)', 'StringBuilder(Object obj)',
                    'StringBuilder(StringBuffer sb)', 'StringBuilder(CharSequence s)',
                    'StringBuilder(CharSequence s, int start, int end)', 'StringBuilder(char[] str)',
                    'StringBuilder(char[] str, int offset, int len)', 'StringBuilder(boolean b)',
                    'StringBuilder(char c)', 'StringBuilder(long lng)', 'StringBuilder(float f)',
                    'StringBuilder(double d)'
                ],
                insert: [
                    'StringBuilder(int index, char[] str, int offset, int len)',
                    'StringBuilder(int offset, Object obj)', 'StringBuilder(int offset, String str)',
                    'StringBuilder(int offset, char[] str)', 'StringBuilder(int dstOffset, CharSequence s)',
                    'StringBuilder(int dstOffset, CharSequence s, int start, int end)',
                    'StringBuilder(int offset, boolean b)', 'StringBuilder(int offset, char c)',
                    'StringBuilder(int offset, int i)', 'StringBuilder(int offset, long l)',
                    'StringBuilder(int offset, float f)', 'StringBuilder(int offset, double d)'
                ],
                delete: 'StringBuilder(int start, int end)', deleteCharAt: 'StringBuilder(int index)',
                replace: 'StringBuilder(int start, int end, String str)', reverse: 'StringBuilder()',
                repeat: ['StringBuilder(int codePoint, int count)', 'StringBuilder(CharSequence cs, int count)'],
                length: 'int()', isEmpty: 'boolean()', charAt: 'char(int index)',
                setCharAt: 'void(int index, char ch)', setLength: 'void(int newLength)', toString: 'String()',
                substring: ['String(int start)', 'String(int start, int end)'],
                indexOf: ['int(String str)', 'int(String str, int fromIndex)'],
                lastIndexOf: ['int(String str)', 'int(String str, int fromIndex)'], capacity: 'int()',
                ensureCapacity: 'void(int minimumCapacity)', appendCodePoint: 'StringBuilder(int codePoint)',
                chars: 'IntStream()', codePoints: 'IntStream()'
            },
            constructors: ['()', '(String str)', '(int capacity)', '(CharSequence seq)']
        },
        Collection: { methods: JAVA_COLLECTION },
        ArrayDeque: {
            methods: JAVA_DEQUE,
            constructors: ['()', '(int numElements)', '(Collection<? extends E> c)']
        },
        SequencedCollection: {
            methods: { ...JAVA_COLLECTION, ...JAVA_SEQUENCED, reversed: 'SequencedCollection<E>()' }
        },
        SequencedSet: { methods: { ...JAVA_COLLECTION, ...JAVA_SEQUENCED, reversed: 'SequencedSet<E>()' } },
        SequencedMap: { methods: JAVA_SEQUENCED_MAP },
        LinkedHashMap: {
            methods: JAVA_SEQUENCED_MAP,
            staticMethods: {
                newLinkedHashMap: 'LinkedHashMap<K, V>(int numMappings)',
                newHashMap: 'HashMap<K, V>(int numMappings)'
            },
            constructors: [
                '()', '(int initialCapacity)', '(Map<? extends K, ? extends V> m)',
                '(int initialCapacity, float loadFactor)',
                '(int initialCapacity, float loadFactor, boolean accessOrder)'
            ]
        },
        LinkedHashSet: {
            methods: { ...JAVA_COLLECTION, ...JAVA_SEQUENCED, reversed: 'SequencedSet<E>()' },
            staticMethods: {
                newLinkedHashSet: 'LinkedHashSet<T>(int numElements)', newHashSet: 'HashSet<T>(int numElements)'
            },
            constructors: [
                '()', '(int initialCapacity)', '(Collection<? extends E> c)',
                '(int initialCapacity, float loadFactor)'
            ]
        },
        SortedMap: { methods: JAVA_SORTED_MAP },
        NavigableMap: { methods: JAVA_NAVIGABLE_MAP },
        SortedSet: { methods: JAVA_SORTED_SET },
        NavigableSet: { methods: JAVA_NAVIGABLE_SET },
        Entry: {
            methods: { getKey: 'K()', getValue: 'V()', setValue: 'V(V value)' },
            staticMethods: {
                comparingByKey: ['Comparator<Map.Entry<K, V>>(Comparator<? super K> cmp)', 'Comparator<Map.Entry<K, V>>()'],
                comparingByValue: ['Comparator<Map.Entry<K, V>>(Comparator<? super V> cmp)', 'Comparator<Map.Entry<K, V>>()'],
                copyOf: 'Map.Entry<K, V>(Map.Entry<? extends K, ? extends V> e)'
            },
            hidden: true
        },
        Iterator: {
            methods: {
                hasNext: 'boolean()', next: 'E()', remove: 'void()',
                forEachRemaining: 'void(Consumer<? super E> action)'
            }
        },
        ListIterator: {
            methods: {
                hasNext: 'boolean()', next: 'E()', remove: 'void()', hasPrevious: 'boolean()', previous: 'E()',
                nextIndex: 'int()', previousIndex: 'int()', set: 'void(E e)', add: 'void(E e)'
            }
        },
        BitSet: {
            methods: {
                set: [
                    'void(int bitIndex)', 'void(int bitIndex, boolean value)', 'void(int fromIndex, int toIndex)',
                    'void(int fromIndex, int toIndex, boolean value)'
                ],
                clear: ['void(int bitIndex)', 'void(int fromIndex, int toIndex)', 'void()'],
                flip: ['void(int bitIndex)', 'void(int fromIndex, int toIndex)'],
                get: ['boolean(int bitIndex)', 'BitSet(int fromIndex, int toIndex)'], and: 'void(BitSet set)',
                or: 'void(BitSet set)', xor: 'void(BitSet set)', andNot: 'void(BitSet set)',
                intersects: 'boolean(BitSet set)', cardinality: 'int()', nextSetBit: 'int(int fromIndex)',
                nextClearBit: 'int(int fromIndex)', previousSetBit: 'int(int fromIndex)',
                previousClearBit: 'int(int fromIndex)', length: 'int()', isEmpty: 'boolean()', size: 'int()',
                clone: 'Object()', toLongArray: 'long[]()', toByteArray: 'byte[]()', stream: 'IntStream()'
            },
            staticMethods: {
                valueOf: [
                    'BitSet(long[] longs)', 'BitSet(LongBuffer lb)', 'BitSet(byte[] bytes)',
                    'BitSet(ByteBuffer bb)'
                ]
            },
            constructors: ['()', '(int nbits)']
        },
        Comparator: {
            methods: {
                compare: 'int(T o1, T o2)', reversed: 'Comparator<T>()',
                thenComparing: [
                    'Comparator<T>(Comparator<? super T> other)',
                    'Comparator<T>(Function<? super T, ? extends U> keyExtractor, Comparator<? super U> keyComparator)',
                    'Comparator<T>(Function<? super T, ? extends U> keyExtractor)'
                ],
                thenComparingInt: 'Comparator<T>(ToIntFunction<? super T> keyExtractor)',
                thenComparingLong: 'Comparator<T>(ToLongFunction<? super T> keyExtractor)',
                thenComparingDouble: 'Comparator<T>(ToDoubleFunction<? super T> keyExtractor)'
            },
            staticMethods: {
                naturalOrder: 'Comparator<T>()', reverseOrder: 'Comparator<T>()',
                comparing: [
                    'Comparator<T>(Function<? super T, ? extends U> keyExtractor, Comparator<? super U> keyComparator)',
                    'Comparator<T>(Function<? super T, ? extends U> keyExtractor)'
                ],
                comparingInt: 'Comparator<T>(ToIntFunction<? super T> keyExtractor)',
                comparingLong: 'Comparator<T>(ToLongFunction<? super T> keyExtractor)',
                comparingDouble: 'Comparator<T>(ToDoubleFunction<? super T> keyExtractor)',
                nullsFirst: 'Comparator<T>(Comparator<? super T> comparator)',
                nullsLast: 'Comparator<T>(Comparator<? super T> comparator)'
            }
        },
        Arrays: {
            staticMethods: {
                sort: [...javaArraySignatures(JAVA_NUMERIC, 'void(#[] a)', 'void(#[] a, int fromIndex, int toIndex)'),
                    'void(Object[] a)',
                    'void(Object[] a, int fromIndex, int toIndex)',
                    'void(T[] a, Comparator<? super T> c)',
                    'void(T[] a, int fromIndex, int toIndex, Comparator<? super T> c)'],
                parallelSort: [...javaArraySignatures(JAVA_NUMERIC, 'void(#[] a)', 'void(#[] a, int fromIndex, int toIndex)'),
                    'void(T[] a)',
                    'void(T[] a, int fromIndex, int toIndex)',
                    'void(T[] a, Comparator<? super T> cmp)',
                    'void(T[] a, int fromIndex, int toIndex, Comparator<? super T> cmp)'],
                binarySearch: [...javaArraySignatures(JAVA_NUMERIC, 'int(#[] a, # key)', 'int(#[] a, int fromIndex, int toIndex, # key)'),
                    'int(Object[] a, Object key)',
                    'int(Object[] a, int fromIndex, int toIndex, Object key)',
                    'int(T[] a, T key, Comparator<? super T> c)',
                    'int(T[] a, int fromIndex, int toIndex, T key, Comparator<? super T> c)'],
                fill: [...javaArraySignatures(JAVA_PRIMITIVES, 'void(#[] a, # val)', 'void(#[] a, int fromIndex, int toIndex, # val)'),
                    'void(Object[] a, Object val)',
                    'void(Object[] a, int fromIndex, int toIndex, Object val)'],
                copyOf: [...javaArraySignatures(JAVA_PRIMITIVES, '#[](#[] original, int newLength)'),
                    'T[](T[] original, int newLength)',
                    'T[](U[] original, int newLength, Class<? extends T[]> newType)'],
                copyOfRange: [...javaArraySignatures(JAVA_PRIMITIVES, '#[](#[] original, int from, int to)'),
                    'T[](T[] original, int from, int to)',
                    'T[](U[] original, int from, int to, Class<? extends T[]> newType)'],
                asList: 'List<T>(T... a)',
                stream: [
                    'IntStream(int[] array)', 'IntStream(int[] array, int startInclusive, int endExclusive)',
                    'Stream<T>(T[] array)', 'Stream<T>(T[] array, int startInclusive, int endExclusive)',
                    'LongStream(long[] array)', 'LongStream(long[] array, int startInclusive, int endExclusive)',
                    'DoubleStream(double[] array)',
                    'DoubleStream(double[] array, int startInclusive, int endExclusive)'
                ],
                setAll: [
                    'void(int[] array, IntUnaryOperator generator)',
                    'void(T[] array, IntFunction<? extends T> generator)',
                    'void(long[] array, IntToLongFunction generator)',
                    'void(double[] array, IntToDoubleFunction generator)'
                ],
                parallelSetAll: [
                    'void(int[] array, IntUnaryOperator generator)',
                    'void(T[] array, IntFunction<? extends T> generator)',
                    'void(long[] array, IntToLongFunction generator)',
                    'void(double[] array, IntToDoubleFunction generator)'
                ],
                parallelPrefix: [
                    'void(int[] array, IntBinaryOperator op)',
                    'void(int[] array, int fromIndex, int toIndex, IntBinaryOperator op)',
                    'void(T[] array, BinaryOperator<T> op)',
                    'void(T[] array, int fromIndex, int toIndex, BinaryOperator<T> op)',
                    'void(long[] array, LongBinaryOperator op)',
                    'void(long[] array, int fromIndex, int toIndex, LongBinaryOperator op)',
                    'void(double[] array, DoubleBinaryOperator op)',
                    'void(double[] array, int fromIndex, int toIndex, DoubleBinaryOperator op)'
                ],
                equals: [...javaArraySignatures(JAVA_PRIMITIVES, 'boolean(#[] a, #[] a2)', 'boolean(#[] a, int aFromIndex, int aToIndex, #[] b, int bFromIndex, int bToIndex)'),
                    'boolean(Object[] a, Object[] a2)',
                    'boolean(Object[] a, int aFromIndex, int aToIndex, Object[] b, int bFromIndex, int bToIndex)',
                    'boolean(T[] a, T[] a2, Comparator<? super T> cmp)',
                    'boolean(T[] a, int aFromIndex, int aToIndex, T[] b, int bFromIndex, int bToIndex, Comparator<? super T> cmp)'],
                deepEquals: 'boolean(Object[] a1, Object[] a2)',
                compare: [...javaArraySignatures(JAVA_PRIMITIVES, 'int(#[] a, #[] b)', 'int(#[] a, int aFromIndex, int aToIndex, #[] b, int bFromIndex, int bToIndex)'),
                    'int(T[] a, T[] b)',
                    'int(T[] a, int aFromIndex, int aToIndex, T[] b, int bFromIndex, int bToIndex)',
                    'int(T[] a, T[] b, Comparator<? super T> cmp)',
                    'int(T[] a, int aFromIndex, int aToIndex, T[] b, int bFromIndex, int bToIndex, Comparator<? super T> cmp)'],
                compareUnsigned: [
                    'int(int[] a, int[] b)',
                    'int(int[] a, int aFromIndex, int aToIndex, int[] b, int bFromIndex, int bToIndex)',
                    'int(byte[] a, byte[] b)',
                    'int(byte[] a, int aFromIndex, int aToIndex, byte[] b, int bFromIndex, int bToIndex)',
                    'int(short[] a, short[] b)',
                    'int(short[] a, int aFromIndex, int aToIndex, short[] b, int bFromIndex, int bToIndex)',
                    'int(long[] a, long[] b)',
                    'int(long[] a, int aFromIndex, int aToIndex, long[] b, int bFromIndex, int bToIndex)'
                ],
                mismatch: [...javaArraySignatures(JAVA_PRIMITIVES, 'int(#[] a, #[] b)', 'int(#[] a, int aFromIndex, int aToIndex, #[] b, int bFromIndex, int bToIndex)'),
                    'int(Object[] a, Object[] b)',
                    'int(Object[] a, int aFromIndex, int aToIndex, Object[] b, int bFromIndex, int bToIndex)',
                    'int(T[] a, T[] b, Comparator<? super T> cmp)',
                    'int(T[] a, int aFromIndex, int aToIndex, T[] b, int bFromIndex, int bToIndex, Comparator<? super T> cmp)'],
                hashCode: [...javaArraySignatures(JAVA_PRIMITIVES, 'int(#[] a)'),
                    'int(Object[] a)'],
                deepHashCode: 'int(Object[] a)',
                toString: [...javaArraySignatures(JAVA_PRIMITIVES, 'String(#[] a)'),
                    'String(Object[] a)'],
                deepToString: 'String(Object[] a)'
            }
        },
        Collections: {
            staticMethods: {
                sort: ['void(List<T> list)', 'void(List<T> list, Comparator<? super T> c)'],
                binarySearch: [
                    'int(List<? extends Comparable<? super T>> list, T key)',
                    'int(List<? extends T> list, T key, Comparator<? super T> c)'
                ],
                reverse: 'void(List<?> list)',
                reverseOrder: ['Comparator<T>(Comparator<T> cmp)', 'Comparator<T>()'],
                swap: 'void(List<?> list, int i, int j)',
                shuffle: [
                    'void(List<?> list)', 'void(List<?> list, Random rnd)',
                    'void(List<?> list, RandomGenerator rnd)'
                ],
                rotate: 'void(List<?> list, int distance)',
                min: [
                    'T(Collection<? extends T> coll)',
                    'T(Collection<? extends T> coll, Comparator<? super T> comp)'
                ],
                max: [
                    'T(Collection<? extends T> coll)',
                    'T(Collection<? extends T> coll, Comparator<? super T> comp)'
                ],
                frequency: 'int(Collection<?> c, Object o)', fill: 'void(List<? super T> list, T obj)',
                copy: 'void(List<? super T> dest, List<? extends T> src)',
                addAll: 'boolean(Collection<? super T> c, T... elements)',
                replaceAll: 'boolean(List<T> list, T oldVal, T newVal)',
                disjoint: 'boolean(Collection<?> c1, Collection<?> c2)', nCopies: 'List<T>(int n, T o)',
                emptyList: 'List<T>()', emptySet: 'Set<T>()', emptyMap: 'Map<K, V>()', singleton: 'Set<T>(T o)',
                singletonList: 'List<T>(T o)', singletonMap: 'Map<K, V>(K key, V value)',
                unmodifiableList: 'List<T>(List<? extends T> list)',
                unmodifiableMap: 'Map<K, V>(Map<? extends K, ? extends V> m)',
                unmodifiableSet: 'Set<T>(Set<? extends T> s)'
            }
        },
        System: {
            staticMethods: {
                arraycopy: 'void(Object src, int srcPos, Object dest, int destPos, int length)',
                currentTimeMillis: 'long()', nanoTime: 'long()'
            },
            staticFields: ['out', 'err']
        },
        PrintStream: {
            methods: {
                print: [
                    'void(int i)', 'void(String s)', 'void(boolean b)', 'void(char c)', 'void(long l)',
                    'void(float f)', 'void(double d)', 'void(char[] s)', 'void(Object obj)'
                ],
                println: [
                    'void(int x)', 'void(String x)', 'void(boolean x)', 'void(char x)', 'void(long x)',
                    'void(float x)', 'void(double x)', 'void(char[] x)', 'void(Object x)', 'void()'
                ],
                printf: [
                    'PrintStream(String format, Object... args)',
                    'PrintStream(Locale l, String format, Object... args)'
                ],
                format: [
                    'PrintStream(String format, Object... args)',
                    'PrintStream(Locale l, String format, Object... args)'
                ]
            },
            hidden: true
        },
        Math: {
            staticMethods: {
                max: [
                    'int(int a, int b)', 'long(long a, long b)', 'float(float a, float b)',
                    'double(double a, double b)'
                ],
                min: [
                    'int(int a, int b)', 'long(long a, long b)', 'float(float a, float b)',
                    'double(double a, double b)'
                ],
                abs: ['int(int a)', 'long(long a)', 'float(float a)', 'double(double a)'],
                pow: 'double(double a, double b)', sqrt: 'double(double a)', cbrt: 'double(double a)',
                ceil: 'double(double a)', floor: 'double(double a)', round: ['int(float a)', 'long(double a)'],
                floorDiv: ['int(int x, int y)', 'long(long x, int y)', 'long(long x, long y)'],
                floorMod: ['int(int x, int y)', 'int(long x, int y)', 'long(long x, long y)'],
                ceilDiv: ['int(int x, int y)', 'long(long x, int y)', 'long(long x, long y)'],
                ceilMod: ['int(int x, int y)', 'int(long x, int y)', 'long(long x, long y)'],
                clamp: [
                    'int(long value, int min, int max)', 'long(long value, long min, long max)',
                    'double(double value, double min, double max)', 'float(float value, float min, float max)'
                ],
                log: 'double(double a)', log10: 'double(double a)', exp: 'double(double a)',
                hypot: 'double(double x, double y)', signum: ['double(double d)', 'float(float f)'],
                addExact: ['int(int x, int y)', 'long(long x, long y)'],
                subtractExact: ['int(int x, int y)', 'long(long x, long y)'],
                multiplyExact: ['int(int x, int y)', 'long(long x, int y)', 'long(long x, long y)'],
                toIntExact: 'int(long value)', random: 'double()', sin: 'double(double a)',
                cos: 'double(double a)', atan2: 'double(double y, double x)'
            },
            staticFields: ['PI', 'E', 'TAU']
        },
        Integer: {
            methods: {
                intValue: 'int()', longValue: 'long()', doubleValue: 'double()',
                compareTo: 'int(Integer anotherInteger)', equals: 'boolean(Object obj)', toString: 'String()'
            },
            staticMethods: {
                valueOf: ['Integer(String s, int radix)', 'Integer(String s)', 'Integer(int i)'],
                compare: 'int(int x, int y)', compareUnsigned: 'int(int x, int y)', min: 'int(int a, int b)',
                max: 'int(int a, int b)', sum: 'int(int a, int b)', signum: 'int(int i)',
                toString: ['String(int i, int radix)', 'String(int i)'], toBinaryString: 'String(int i)',
                toHexString: 'String(int i)', toOctalString: 'String(int i)',
                toUnsignedString: ['String(int i, int radix)', 'String(int i)'], bitCount: 'int(int i)',
                highestOneBit: 'int(int i)', lowestOneBit: 'int(int i)', numberOfLeadingZeros: 'int(int i)',
                numberOfTrailingZeros: 'int(int i)', reverse: 'int(int i)', reverseBytes: 'int(int i)',
                rotateLeft: 'int(int i, int distance)', rotateRight: 'int(int i, int distance)',
                divideUnsigned: 'int(int dividend, int divisor)',
                remainderUnsigned: 'int(int dividend, int divisor)',
                parseInt: [
                    'int(String s, int radix)', 'int(String s)',
                    'int(CharSequence s, int beginIndex, int endIndex, int radix)'
                ],
                parseUnsignedInt: [
                    'int(String s, int radix)', 'int(String s)',
                    'int(CharSequence s, int beginIndex, int endIndex, int radix)'
                ],
                toUnsignedLong: 'long(int x)'
            },
            staticFields: ['MAX_VALUE', 'MIN_VALUE', 'SIZE', 'BYTES']
        },
        Long: {
            methods: {
                intValue: 'int()', longValue: 'long()', doubleValue: 'double()',
                compareTo: 'int(Long anotherLong)', equals: 'boolean(Object obj)', toString: 'String()'
            },
            staticMethods: {
                valueOf: ['Long(String s, int radix)', 'Long(String s)', 'Long(long l)'],
                compare: 'int(long x, long y)', compareUnsigned: 'int(long x, long y)',
                min: 'long(long a, long b)', max: 'long(long a, long b)', sum: 'long(long a, long b)',
                signum: 'int(long i)', toString: ['String(long i, int radix)', 'String(long i)'],
                toBinaryString: 'String(long i)', toHexString: 'String(long i)', toOctalString: 'String(long i)',
                toUnsignedString: ['String(long i, int radix)', 'String(long i)'], bitCount: 'int(long i)',
                highestOneBit: 'long(long i)', lowestOneBit: 'long(long i)', numberOfLeadingZeros: 'int(long i)',
                numberOfTrailingZeros: 'int(long i)', reverse: 'long(long i)', reverseBytes: 'long(long i)',
                rotateLeft: 'long(long i, int distance)', rotateRight: 'long(long i, int distance)',
                divideUnsigned: 'long(long dividend, long divisor)',
                remainderUnsigned: 'long(long dividend, long divisor)',
                parseLong: [
                    'long(String s, int radix)', 'long(String s)',
                    'long(CharSequence s, int beginIndex, int endIndex, int radix)'
                ],
                parseUnsignedLong: [
                    'long(String s, int radix)', 'long(String s)',
                    'long(CharSequence s, int beginIndex, int endIndex, int radix)'
                ]
            },
            staticFields: ['MAX_VALUE', 'MIN_VALUE', 'SIZE', 'BYTES']
        },
        Double: {
            methods: {
                intValue: 'int()', longValue: 'long()', doubleValue: 'double()',
                compareTo: 'int(Double anotherDouble)', equals: 'boolean(Object obj)', toString: 'String()',
                isNaN: 'boolean()', isInfinite: 'boolean()'
            },
            staticMethods: {
                parseDouble: 'double(String s)', valueOf: ['Double(String s)', 'Double(double d)'],
                compare: 'int(double d1, double d2)', max: 'double(double a, double b)',
                min: 'double(double a, double b)', sum: 'double(double a, double b)', isNaN: 'boolean(double v)',
                isFinite: 'boolean(double d)', isInfinite: 'boolean(double v)', toString: 'String(double d)'
            },
            staticFields: ['MAX_VALUE', 'MIN_VALUE', 'SIZE', 'BYTES', 'NaN', 'POSITIVE_INFINITY', 'NEGATIVE_INFINITY']
        },
        Character: {
            methods: {
                charValue: 'char()', compareTo: 'int(Character anotherCharacter)', equals: 'boolean(Object obj)',
                toString: 'String()'
            },
            staticMethods: {
                isDigit: ['boolean(int codePoint)', 'boolean(char ch)'],
                isLetter: ['boolean(int codePoint)', 'boolean(char ch)'],
                isLetterOrDigit: ['boolean(int codePoint)', 'boolean(char ch)'],
                isUpperCase: ['boolean(int codePoint)', 'boolean(char ch)'],
                isLowerCase: ['boolean(int codePoint)', 'boolean(char ch)'],
                isWhitespace: ['boolean(int codePoint)', 'boolean(char ch)'],
                isAlphabetic: 'boolean(int codePoint)', toUpperCase: ['int(int codePoint)', 'char(char ch)'],
                toLowerCase: ['int(int codePoint)', 'char(char ch)'],
                getNumericValue: ['int(int codePoint)', 'int(char ch)'],
                digit: ['int(int codePoint, int radix)', 'int(char ch, int radix)'],
                forDigit: 'char(int digit, int radix)', compare: 'int(char x, char y)',
                valueOf: 'Character(char c)', toString: ['String(int codePoint)', 'String(char c)'],
                toChars: ['int(int codePoint, char[] dst, int dstIndex)', 'char[](int codePoint)']
            },
            staticFields: ['MIN_VALUE', 'MAX_VALUE']
        },
        BigInteger: {
            methods: {
                intValue: 'int()', longValue: 'long()', doubleValue: 'double()', compareTo: 'int(BigInteger val)',
                equals: 'boolean(Object x)', toString: ['String(int radix)', 'String()'],
                add: 'BigInteger(BigInteger val)', subtract: 'BigInteger(BigInteger val)',
                multiply: 'BigInteger(BigInteger val)', divide: 'BigInteger(BigInteger val)',
                remainder: 'BigInteger(BigInteger val)', mod: 'BigInteger(BigInteger m)',
                modPow: 'BigInteger(BigInteger exponent, BigInteger m)', modInverse: 'BigInteger(BigInteger m)',
                pow: 'BigInteger(int exponent)', sqrt: 'BigInteger()', gcd: 'BigInteger(BigInteger val)',
                abs: 'BigInteger()', negate: 'BigInteger()', signum: 'int()', min: 'BigInteger(BigInteger val)',
                max: 'BigInteger(BigInteger val)', bitCount: 'int()', bitLength: 'int()',
                testBit: 'boolean(int n)', shiftLeft: 'BigInteger(int n)', shiftRight: 'BigInteger(int n)',
                and: 'BigInteger(BigInteger val)', or: 'BigInteger(BigInteger val)',
                xor: 'BigInteger(BigInteger val)', not: 'BigInteger()', isProbablePrime: 'boolean(int certainty)'
            },
            staticMethods: { valueOf: 'BigInteger(long val)' },
            staticFields: ['ZERO', 'ONE', 'TWO', 'TEN'],
            constructors: [
                '(byte[] val)', '(String val)', '(String val, int radix)', '(int numBits, Random rnd)',
                '(byte[] val, int off, int len)', '(int signum, byte[] magnitude)',
                '(int bitLength, int certainty, Random rnd)', '(int signum, byte[] magnitude, int off, int len)'
            ]
        },
        Stream: {
            methods: {
                filter: 'Stream<T>(Predicate<? super T> predicate)',
                map: 'Stream<R>(Function<? super T, ? extends R> mapper)',
                flatMap: 'Stream<R>(Function<? super T, ? extends Stream<? extends R>> mapper)',
                distinct: 'Stream<T>()', sorted: ['Stream<T>(Comparator<? super T> comparator)', 'Stream<T>()'],
                limit: 'Stream<T>(long maxSize)', skip: 'Stream<T>(long n)',
                takeWhile: 'Stream<T>(Predicate<? super T> predicate)',
                dropWhile: 'Stream<T>(Predicate<? super T> predicate)',
                peek: 'Stream<T>(Consumer<? super T> action)', forEach: 'void(Consumer<? super T> action)',
                forEachOrdered: 'void(Consumer<? super T> action)',
                toArray: ['A[](IntFunction<A[]> generator)', 'Object[]()'],
                collect: [
                    'R(Supplier<R> supplier, BiConsumer<R, ? super T> accumulator, BiConsumer<R, R> combiner)',
                    'R(Collector<? super T, A, R> collector)'
                ],
                reduce: [
                    'T(T identity, BinaryOperator<T> accumulator)', 'Optional<T>(BinaryOperator<T> accumulator)',
                    'U(U identity, BiFunction<U, ? super T, U> accumulator, BinaryOperator<U> combiner)'
                ],
                count: 'long()', min: 'Optional<T>(Comparator<? super T> comparator)',
                max: 'Optional<T>(Comparator<? super T> comparator)',
                anyMatch: 'boolean(Predicate<? super T> predicate)',
                allMatch: 'boolean(Predicate<? super T> predicate)',
                noneMatch: 'boolean(Predicate<? super T> predicate)', findFirst: 'Optional<T>()',
                findAny: 'Optional<T>()', iterator: 'Iterator<T>()', toList: 'List<T>()',
                mapToInt: 'IntStream(ToIntFunction<? super T> mapper)',
                mapToLong: 'LongStream(ToLongFunction<? super T> mapper)',
                mapToDouble: 'DoubleStream(ToDoubleFunction<? super T> mapper)',
                flatMapToInt: 'IntStream(Function<? super T, ? extends IntStream> mapper)'
            },
            staticMethods: {
                of: ['Stream<T>(T t)', 'Stream<T>(T... values)'], empty: 'Stream<T>()',
                iterate: [
                    'Stream<T>(T seed, UnaryOperator<T> f)',
                    'Stream<T>(T seed, Predicate<? super T> hasNext, UnaryOperator<T> next)'
                ],
                generate: 'Stream<T>(Supplier<? extends T> s)',
                concat: 'Stream<T>(Stream<? extends T> a, Stream<? extends T> b)', ofNullable: 'Stream<T>(T t)'
            }
        },
        IntStream: {
            methods: {
                filter: 'IntStream(IntPredicate predicate)', map: 'IntStream(IntUnaryOperator mapper)',
                flatMap: 'IntStream(IntFunction<? extends IntStream> mapper)', distinct: 'IntStream()',
                sorted: 'IntStream()', limit: 'IntStream(long maxSize)', skip: 'IntStream(long n)',
                takeWhile: 'IntStream(IntPredicate predicate)', dropWhile: 'IntStream(IntPredicate predicate)',
                peek: 'IntStream(IntConsumer action)', forEach: 'void(IntConsumer action)',
                forEachOrdered: 'void(IntConsumer action)', toArray: 'int[]()',
                collect: 'R(Supplier<R> supplier, ObjIntConsumer<R> accumulator, BiConsumer<R, R> combiner)',
                reduce: ['int(int identity, IntBinaryOperator op)', 'OptionalInt(IntBinaryOperator op)'],
                count: 'long()', min: 'OptionalInt()', max: 'OptionalInt()',
                anyMatch: 'boolean(IntPredicate predicate)', allMatch: 'boolean(IntPredicate predicate)',
                noneMatch: 'boolean(IntPredicate predicate)', findFirst: 'OptionalInt()',
                findAny: 'OptionalInt()', iterator: 'PrimitiveIterator.OfInt()',
                mapToObj: 'Stream<U>(IntFunction<? extends U> mapper)', boxed: 'Stream<Integer>()', sum: 'int()',
                average: 'OptionalDouble()', summaryStatistics: 'IntSummaryStatistics()',
                mapToLong: 'LongStream(IntToLongFunction mapper)',
                mapToDouble: 'DoubleStream(IntToDoubleFunction mapper)', asLongStream: 'LongStream()',
                asDoubleStream: 'DoubleStream()'
            },
            staticMethods: {
                of: ['IntStream(int t)', 'IntStream(int... values)'], empty: 'IntStream()',
                iterate: [
                    'IntStream(int seed, IntUnaryOperator f)',
                    'IntStream(int seed, IntPredicate hasNext, IntUnaryOperator next)'
                ],
                generate: 'IntStream(IntSupplier s)', concat: 'IntStream(IntStream a, IntStream b)',
                range: 'IntStream(int startInclusive, int endExclusive)',
                rangeClosed: 'IntStream(int startInclusive, int endInclusive)'
            }
        },
        LongStream: {
            methods: {
                filter: 'LongStream(LongPredicate predicate)', map: 'LongStream(LongUnaryOperator mapper)',
                flatMap: 'LongStream(LongFunction<? extends LongStream> mapper)', distinct: 'LongStream()',
                sorted: 'LongStream()', limit: 'LongStream(long maxSize)', skip: 'LongStream(long n)',
                takeWhile: 'LongStream(LongPredicate predicate)',
                dropWhile: 'LongStream(LongPredicate predicate)', peek: 'LongStream(LongConsumer action)',
                forEach: 'void(LongConsumer action)', forEachOrdered: 'void(LongConsumer action)',
                toArray: 'long[]()',
                collect: 'R(Supplier<R> supplier, ObjLongConsumer<R> accumulator, BiConsumer<R, R> combiner)',
                reduce: ['long(long identity, LongBinaryOperator op)', 'OptionalLong(LongBinaryOperator op)'],
                count: 'long()', min: 'OptionalLong()', max: 'OptionalLong()',
                anyMatch: 'boolean(LongPredicate predicate)', allMatch: 'boolean(LongPredicate predicate)',
                noneMatch: 'boolean(LongPredicate predicate)', findFirst: 'OptionalLong()',
                findAny: 'OptionalLong()', iterator: 'PrimitiveIterator.OfLong()',
                mapToObj: 'Stream<U>(LongFunction<? extends U> mapper)', boxed: 'Stream<Long>()', sum: 'long()',
                average: 'OptionalDouble()', summaryStatistics: 'LongSummaryStatistics()',
                mapToInt: 'IntStream(LongToIntFunction mapper)',
                mapToDouble: 'DoubleStream(LongToDoubleFunction mapper)', asDoubleStream: 'DoubleStream()'
            },
            staticMethods: {
                of: ['LongStream(long t)', 'LongStream(long... values)'], empty: 'LongStream()',
                iterate: [
                    'LongStream(long seed, LongUnaryOperator f)',
                    'LongStream(long seed, LongPredicate hasNext, LongUnaryOperator next)'
                ],
                generate: 'LongStream(LongSupplier s)', concat: 'LongStream(LongStream a, LongStream b)',
                range: 'LongStream(long startInclusive, long endExclusive)',
                rangeClosed: 'LongStream(long startInclusive, long endInclusive)'
            }
        },
        DoubleStream: {
            methods: {
                filter: 'DoubleStream(DoublePredicate predicate)',
                map: 'DoubleStream(DoubleUnaryOperator mapper)',
                flatMap: 'DoubleStream(DoubleFunction<? extends DoubleStream> mapper)',
                distinct: 'DoubleStream()', sorted: 'DoubleStream()', limit: 'DoubleStream(long maxSize)',
                skip: 'DoubleStream(long n)', takeWhile: 'DoubleStream(DoublePredicate predicate)',
                dropWhile: 'DoubleStream(DoublePredicate predicate)', peek: 'DoubleStream(DoubleConsumer action)',
                forEach: 'void(DoubleConsumer action)', forEachOrdered: 'void(DoubleConsumer action)',
                toArray: 'double[]()',
                collect: 'R(Supplier<R> supplier, ObjDoubleConsumer<R> accumulator, BiConsumer<R, R> combiner)',
                reduce: ['double(double identity, DoubleBinaryOperator op)', 'OptionalDouble(DoubleBinaryOperator op)'],
                count: 'long()', min: 'OptionalDouble()', max: 'OptionalDouble()',
                anyMatch: 'boolean(DoublePredicate predicate)', allMatch: 'boolean(DoublePredicate predicate)',
                noneMatch: 'boolean(DoublePredicate predicate)', findFirst: 'OptionalDouble()',
                findAny: 'OptionalDouble()', iterator: 'PrimitiveIterator.OfDouble()',
                mapToObj: 'Stream<U>(DoubleFunction<? extends U> mapper)', boxed: 'Stream<Double>()',
                sum: 'double()', average: 'OptionalDouble()', summaryStatistics: 'DoubleSummaryStatistics()',
                mapToInt: 'IntStream(DoubleToIntFunction mapper)',
                mapToLong: 'LongStream(DoubleToLongFunction mapper)'
            },
            staticMethods: {
                of: ['DoubleStream(double t)', 'DoubleStream(double... values)'], empty: 'DoubleStream()',
                iterate: [
                    'DoubleStream(double seed, DoubleUnaryOperator f)',
                    'DoubleStream(double seed, DoublePredicate hasNext, DoubleUnaryOperator next)'
                ],
                generate: 'DoubleStream(DoubleSupplier s)',
                concat: 'DoubleStream(DoubleStream a, DoubleStream b)'
            }
        },
        Collectors: {
            staticMethods: {
                toList: 'Collector<T, ?, List<T>>()', toSet: 'Collector<T, ?, Set<T>>()',
                toMap: [
                    'Collector<T, ?, Map<K, U>>(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper)',
                    'Collector<T, ?, Map<K, U>>(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper, BinaryOperator<U> mergeFunction)',
                    'Collector<T, ?, M>(Function<? super T, ? extends K> keyMapper, Function<? super T, ? extends U> valueMapper, BinaryOperator<U> mergeFunction, Supplier<M> mapFactory)'
                ],
                toCollection: 'Collector<T, ?, C>(Supplier<C> collectionFactory)',
                joining: [
                    'Collector<CharSequence, ?, String>(CharSequence delimiter)',
                    'Collector<CharSequence, ?, String>(CharSequence delimiter, CharSequence prefix, CharSequence suffix)',
                    'Collector<CharSequence, ?, String>()'
                ],
                counting: 'Collector<T, ?, Long>()',
                groupingBy: [
                    'Collector<T, ?, Map<K, List<T>>>(Function<? super T, ? extends K> classifier)',
                    'Collector<T, ?, Map<K, D>>(Function<? super T, ? extends K> classifier, Collector<? super T, A, D> downstream)',
                    'Collector<T, ?, M>(Function<? super T, ? extends K> classifier, Supplier<M> mapFactory, Collector<? super T, A, D> downstream)'
                ],
                mapping: 'Collector<T, ?, R>(Function<? super T, ? extends U> mapper, Collector<? super U, A, R> downstream)',
                partitioningBy: [
                    'Collector<T, ?, Map<Boolean, List<T>>>(Predicate<? super T> predicate)',
                    'Collector<T, ?, Map<Boolean, D>>(Predicate<? super T> predicate, Collector<? super T, A, D> downstream)'
                ],
                summingInt: 'Collector<T, ?, Integer>(ToIntFunction<? super T> mapper)',
                summingLong: 'Collector<T, ?, Long>(ToLongFunction<? super T> mapper)',
                maxBy: 'Collector<T, ?, Optional<T>>(Comparator<? super T> comparator)',
                minBy: 'Collector<T, ?, Optional<T>>(Comparator<? super T> comparator)'
            }
        },
        Optional: {
            methods: {
                isPresent: 'boolean()', isEmpty: 'boolean()', ifPresent: 'void(Consumer<? super T> action)',
                orElse: 'T(T other)', orElseGet: 'T(Supplier<? extends T> supplier)',
                orElseThrow: ['T(Supplier<? extends X> exceptionSupplier)', 'T()'], stream: 'Stream<T>()',
                get: 'T()', map: 'Optional<U>(Function<? super T, ? extends U> mapper)',
                flatMap: 'Optional<U>(Function<? super T, ? extends Optional<? extends U>> mapper)',
                filter: 'Optional<T>(Predicate<? super T> predicate)'
            },
            staticMethods: { of: 'Optional<T>(T value)', ofNullable: 'Optional<T>(T value)', empty: 'Optional<T>()' }
        },
        OptionalInt: {
            methods: {
                isPresent: 'boolean()', isEmpty: 'boolean()', ifPresent: 'void(IntConsumer action)',
                orElse: 'int(int other)', orElseGet: 'int(IntSupplier supplier)',
                orElseThrow: ['int(Supplier<? extends X> exceptionSupplier)', 'int()'], stream: 'IntStream()',
                getAsInt: 'int()'
            },
            staticMethods: { of: 'OptionalInt(int value)', empty: 'OptionalInt()' }
        },
        OptionalLong: {
            methods: {
                isPresent: 'boolean()', isEmpty: 'boolean()', ifPresent: 'void(LongConsumer action)',
                orElse: 'long(long other)', orElseGet: 'long(LongSupplier supplier)',
                orElseThrow: ['long(Supplier<? extends X> exceptionSupplier)', 'long()'], stream: 'LongStream()',
                getAsLong: 'long()'
            },
            staticMethods: { of: 'OptionalLong(long value)', empty: 'OptionalLong()' }
        },
        OptionalDouble: {
            methods: {
                isPresent: 'boolean()', isEmpty: 'boolean()', ifPresent: 'void(DoubleConsumer action)',
                orElse: 'double(double other)', orElseGet: 'double(DoubleSupplier supplier)',
                orElseThrow: ['double(Supplier<? extends X> exceptionSupplier)', 'double()'],
                stream: 'DoubleStream()', getAsDouble: 'double()'
            },
            staticMethods: { of: 'OptionalDouble(double value)', empty: 'OptionalDouble()' }
        },
        array: { methods: { clone: 'array()' }, fields: ['length'], hidden: true },
        TreeNode: { fields: ['val', 'left', 'right'] },
        ListNode: { fields: ['val', 'next'] },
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
        const enableJavaHints = () => {
            if (isModelLanguage(editor.getModel(), LANGUAGE_IDS.java)) {
                editor.updateOptions({ parameterHints: { enabled: true } });
            }
        };
        enableJavaHints();
        editor.onDidChangeModelLanguage?.(enableJavaHints);
        editor.onDidChangeModel?.(enableJavaHints);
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
        const overloads = javaOverloads(receiver, member);
        if (!overloads.length) return;

        // Most chained calls can reuse the declared return type. These cases
        // also need the element type supplied by an argument or collector.
        if (base === 'Arrays') {
            const input = varTable.get(args.split(',')[0].trim())?.type;
            if (member === 'copyOf' || member === 'copyOfRange') return input || 'array';
            if (member === 'stream') {
                const element = input && javaElementType(input);
                if (!element) return 'Stream';
                return ({ int: 'IntStream', long: 'LongStream', double: 'DoubleStream' })[element]
                    || 'Stream<' + element + '>';
            }
        }
        if (base === 'Stream' && member === 'collect') {
            const collector = args.match(/^Collectors\.to(List|Set)\s*\(/);
            if (collector) {
                const element = javaElementType(type);
                return element ? collector[1] + '<' + element + '>' : collector[1];
            }
        }
        if (member === 'clone') return type;
        if (overloads.every(sig => sig.ret === overloads[0].ret)) return overloads[0].ret;
        return rankJavaOverloads(overloads, splitTopLevel(args, ','), varTable)[0]?.ret;
    }

    // Ignore declarations in comments and delimiters inside string/char arguments.
    function maskJavaLiterals(code) {
        return code.replace(/\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|"""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\r\n])*(?:"|$)|'(?:\\.|[^'\\\r\n])*(?:'|$)/g,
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
            ? [[Object.keys(api.staticMethods || {}), kinds.Method], [api.staticFields, kinds.Constant], [api.nestedTypes, kinds.Class]]
            : [[Object.keys(api.methods || {}), kinds.Method], [api.fields, kinds.Field]];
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

    // Preferred concrete implementations for common LeetCode declarations.
    const JAVA_IMPLEMENTATIONS = {
        List: ['ArrayList', 'LinkedList', 'Stack'],
        Collection: ['ArrayList', 'HashSet', 'ArrayDeque', 'LinkedList', 'PriorityQueue', 'TreeSet', 'LinkedHashSet', 'Stack'],
        SequencedCollection: ['ArrayList', 'ArrayDeque', 'LinkedList', 'LinkedHashSet', 'TreeSet', 'Stack'],
        Queue: ['ArrayDeque', 'LinkedList', 'PriorityQueue'],
        Deque: ['ArrayDeque', 'LinkedList'],
        Set: ['HashSet', 'LinkedHashSet', 'TreeSet'],
        HashSet: ['HashSet', 'LinkedHashSet'],
        SequencedSet: ['LinkedHashSet', 'TreeSet'],
        SortedSet: ['TreeSet'],
        NavigableSet: ['TreeSet'],
        Map: ['HashMap', 'LinkedHashMap', 'TreeMap'],
        HashMap: ['HashMap', 'LinkedHashMap'],
        SequencedMap: ['LinkedHashMap', 'TreeMap'],
        SortedMap: ['TreeMap'],
        NavigableMap: ['TreeMap'],
        CharSequence: ['StringBuilder', 'String', 'StringBuffer']
    };
    JAVA_IMPLEMENTATIONS.Iterable = JAVA_IMPLEMENTATIONS.Collection;
    const JAVA_CONCRETE_TYPES = [
        ...Object.keys(JAVA_API).filter(name => JAVA_API[name].constructors), 'TreeNode', 'ListNode'
    ];

    // Discard completed blocks and later declarations when ranking local variables.
    function javaExpressionContext(prefix, index) {
        const method = [...javaMethodDeclarations(prefix)].at(-1);
        const scopes = [''];
        for (const part of prefix.slice(method?.start || 0).match(/[^{}]+|[{}]/g) || []) {
            if (part === '{') scopes.push('');
            else if (part === '}' && scopes.length > 1) scopes.pop();
            else scopes[scopes.length - 1] += part;
        }
        const local = buildJavaVarTable(scopes.join('\n'));
        if (/\breturn\s*$/.test(prefix)) return { expected: method?.ret, local };
        const assignment = /([\w$]+)((?:\s*\[[^\]]+\])*)\s*=\s*$/.exec(prefix);
        if (assignment) {
            const [, name, subscripts] = assignment;
            if (/\bvar\s+[\w$]+\s*=\s*$/.test(prefix)) return {};
            let expected = (local.get(name) || index.varTable.get(name))?.type;
            for (const ch of subscripts) {
                if (ch === '[' && expected) expected = javaElementType(expected);
            }
            local.delete(name);
            return { expected, local };
        }

        const call = javaCallAtCursor(prefix);
        if (!call) return {};
        const vars = new Map([...index.varTable, ...local]);
        const signatures = javaCallSignatures(call, { ...index, varTable: vars });
        const arg = call.args.length - 1;
        const lambda = call.args[arg].endsWith('->');
        for (const { params } of signatures) {
            const param = params[Math.min(arg, params.length - 1)];
            if (!param) continue;
            let type = param.replace(/\s+[\w$]+$/, '').replace(/\.\.\.$/, '');
            if (lambda) {
                // e.g. map.computeIfAbsent(key, k -> new ArrayList<>())
                type = javaTypeArguments(type).at(-1)?.replace(/^\?\s+extends\s+/, '');
            }
            if (type && !/^(?:Object|[A-Z])$/.test(type)) return { expected: type, local };
        }
        return {};
    }

    function javaMatchesExpectedType(type, expected) {
        const compact = t => t.replace(/\bjava\.(?:lang|util)\.|\s+/g, '');
        const actual = compact(type);
        const target = compact(expected);
        if (actual === target || JAVA_BOXED_TYPES[actual] === target || JAVA_BOXED_TYPES[target] === actual) return true;
        if (actual.endsWith(']') || target.endsWith(']')) return false;
        const base = normalizeType(type);
        if (!JAVA_IMPLEMENTATIONS[normalizeType(expected)]?.includes(base)) return false;
        // Matching container classes alone cannot make List<String> a List<Integer>.
        return !target.includes('<') || actual.slice(base.length) === target.slice(target.indexOf('<'));
    }

    function javaConstructorSuggestions(expected, prefix, model, position, monaco, range) {
        const base = normalizeType(expected);
        const array = expected && normalizeJavaType(expected) === 'array';
        const implementations = JAVA_IMPLEMENTATIONS[base];
        const known = array || !!implementations || JAVA_CONCRETE_TYPES.includes(base);
        const candidates = array ? [base] : implementations || (known ? [base] : JAVA_CONCRETE_TYPES);
        const word = model.getWordAtPosition?.(position);
        if (word && word.startColumn === range.startColumn) range.endColumn = word.endColumn;
        const suffix = model.getLineContent?.(position.lineNumber).slice(range.endColumn - 1).trimStart() || '';
        const generic = !array && expected?.includes('<');
        const suggestions = [];
        for (const name of candidates) {
            if (!name.toLowerCase().startsWith(prefix.toLowerCase())) continue;
            let insertText = name;
            if (known && !suffix.startsWith('<') && !suffix.startsWith('[')) {
                if (array) {
                    const brackets = expected.slice(expected.lastIndexOf('>') + 1);
                    const dimensions = brackets.match(/\[/g)?.length || 1;
                    insertText += '[$0]' + '[]'.repeat(dimensions - 1);
                } else {
                    if (generic) insertText += '<>';
                    if (!suffix.startsWith('(')) insertText += '($0)';
                }
            }
            const item = {
                label: name, filterText: name, insertText, range,
                kind: monaco.languages.CompletionItemKind.Constructor,
                detail: known ? 'new ' + insertText.replace('$0', '') + ' → ' + expected : 'new ' + name,
                sortText: String(suggestions.length).padStart(3, '0'),
                preselect: !!known && suggestions.length === 0
            };
            if (insertText.includes('$0')) {
                item.insertTextRules = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;
                if (!array) item.command = { id: 'editor.action.triggerParameterHints', title: 'Show parameter hints' };
            }
            suggestions.push(item);
        }
        return suggestions;
    }

    function registerJavaCompletion(monaco) {
        const indexByModel = new WeakMap();

        const buildIndex = (model) => {
            try {
                const code = model.getValue();
                const maskedCode = maskJavaLiterals(code);
                const varTable = buildJavaVarTable(maskedCode);
                const funcSet = new Set();
                const funcRe = /\b([a-zA-Z_]\w*)\s*\(/g;
                let m;
                while ((m = funcRe.exec(maskedCode)) !== null) {
                    const name = m[1];
                    if (!KEYWORD_BLOCKLIST.has(name) && !JAVA_API[name]) {
                        funcSet.add(name);
                    }
                }
                const index = {
                    maskedCode,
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
            triggerCharacters: ['.', ' ', ...IDENTIFIER_TRIGGER_CHARACTERS],
            provideCompletionItems: (model, position, context) => {
                try {
                    let { varTable, funcSet } = getIndex(model);
                    const word = model.getWordUntilPosition(position);
                    const range = getRange(position, word);

                    const textUntil = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    const ctorPattern = /\bnew\s+(?:java\.(?:util|lang|math)\.)?([\w$]*)$/;
                    const valuePattern = /(?:\breturn\s+|[\w$\]]\s*=|[(,]|->)\s*([\w$]*)$/;
                    const memberMatch = textUntil.match(/\.\s*([\w$]*)$/);
                    const globalWord = memberMatch ? '' : word.word;
                    const preferred = [];
                    let usedNames;
                    if (globalWord || /\bnew\s/.test(textUntil) || valuePattern.test(textUntil) || /^\s*$/.test(textUntil)) {
                        const prefix = maskJavaLiterals(model.getValueInRange({
                            startLineNumber: 1, startColumn: 1,
                            endLineNumber: position.lineNumber, endColumn: position.column
                        }));
                        const ctor = prefix.match(ctorPattern);
                        if (ctor) {
                            const { expected } = javaExpressionContext(prefix.slice(0, ctor.index), getIndex(model, true));
                            const suggestions = javaConstructorSuggestions(expected, ctor[1], model, position, monaco, range);
                            return { suggestions };
                        }
                        const value = prefix.match(valuePattern);
                        if (value) {
                            const typed = value[1];
                            const before = prefix.slice(0, prefix.length - typed.length);
                            const { expected, local } = javaExpressionContext(before, getIndex(model, true));
                            if (expected) {
                                for (const item of makeVariableSuggestions(local, monaco, range)) {
                                    if (item.label.startsWith(typed) && javaMatchesExpectedType(item.detail, expected)) {
                                        item.sortText = '00_0_' + item.label;
                                        item.preselect = true;
                                        preferred.push(item);
                                    }
                                }
                            }
                        }
                        if (globalWord) {
                            // Count only complete identifiers before the word being edited.
                            usedNames = new Set(prefix.slice(0, -globalWord.length).match(/[\w$]+/g));
                        }
                    }
                    if (context?.triggerCharacter === ' ') return { suggestions: preferred };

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
                    const suggestions = preferred;
                    const seen = new Set(preferred.map(item => item.label));
                    const addSymbol = item => {
                        if (seen.has(item.label)) return;
                        if (usedNames?.has(item.label) && item.label.startsWith(globalWord)) {
                            // Keep expected-type matches (00_0_) ahead of previously used names.
                            item.sortText = '00_1_' + item.sortText;
                        }
                        suggestions.push(item);
                        seen.add(item.label);
                    };

                    for (const kw of JAVA_KEYWORDS) {
                        if (!seen.has(kw)) {
                            suggestions.push({ label: kw, kind: monaco.languages.CompletionItemKind.Keyword, insertText: kw, sortText: '00_' + kw, range: range });
                            seen.add(kw);
                        }
                    }
                    for (const fn of funcSet) {
                        addSymbol({ label: fn, kind: monaco.languages.CompletionItemKind.Function, insertText: fn, sortText: '05_' + fn, range });
                    }
                    for (const s of makeVariableSuggestions(varTable, monaco, range)) {
                        addSymbol(s);
                    }
                    for (const s of makeSnippetSuggestions(JAVA_SNIPPETS, monaco, range)) {
                        if (!seen.has(s.label)) { suggestions.push(s); seen.add(s.label); }
                    }
                    for (const s of makeTypeSuggestions(JAVA_API, monaco, range)) {
                        addSymbol(s);
                    }

                    return { suggestions };
                } catch (e) {
                    return { suggestions: [] };
                }
            }
        };
        registerCompletionProvider(monaco, LANGUAGE_IDS.java, completionProvider);
        registerJavaSignatureHelp(monaco, getIndex);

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
                                    ...Object.keys(info.staticMethods || {}), ...(info.fields || []), ...Object.keys(info.methods || {})])]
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

    // Find the innermost open call. Commas in nested calls, array initializers,
    // generic type arguments and lambda parameter lists belong to their own scope.
    function javaCallAtCursor(prefix) {
        const text = maskJavaLiterals(prefix);
        const stack = [];
        const tokens = /(?:\b[A-Z_$][\w$]*|\.)\s*<[\w$.,?\s<>\[\]]*>|[()[\]{},;]/g;
        let token;
        while ((token = tokens.exec(text))) {
            const ch = token[0];
            if (ch === '(') {
                stack.push({ start: token.index, commas: [] });
            } else if (ch === '[' || ch === '{') {
                stack.push(null);
            } else if (ch === ')' || ch === ']' || ch === '}') {
                stack.pop();
            } else if (ch === ',') {
                stack.at(-1)?.commas.push(token.index);
            } else if (ch === ';' && stack.length) {
                stack[stack.length - 1] = null;
            }
        }
        const call = stack.at(-1);
        if (!call) return null;
        const head = text.slice(0, call.start).trimEnd();
        const offsets = [call.start, ...call.commas, text.length];
        const args = offsets.slice(1).map((end, i) => text.slice(offsets[i] + 1, end).trim());
        const ctor = head.match(/\bnew\s+([\w$.]+(?:\s*<[^;(){}]*>)?)$/);
        if (ctor) return { constructorType: ctor[1], args };
        const method = head.match(/[a-zA-Z_$][\w$]*$/);
        if (!method || JAVA_KEYWORDS.includes(method[0])) return null;
        const left = head.slice(0, method.index).trimEnd();
        const target = left.endsWith('.') ? left.slice(0, -1).trimEnd() : '';
        return { target, name: method[0], args };
    }

    function javaParameters(text) {
        return text.trim() ? splitTopLevel(text, ',') : [];
    }

    // Only bind the receiver's type variables. Method-local type variables such
    // as T in Collection<E>.toArray(T[] a) are independent of the element type.
    function javaOverloads(receiver, member, constructing = false) {
        const base = normalizeJavaType(receiver.type);
        const api = JAVA_API[base];
        if (!api) return [];
        const methods = receiver.isStatic ? api.staticMethods : api.methods;
        if (!constructing && (!methods || !Object.hasOwn(methods, member))) return [];
        const definitions = constructing ? api.constructors : methods[member];
        if (!definitions) return [];
        const [first, second] = receiver.isStatic ? [] : javaTypeArguments(receiver.type);
        const bindings = base.endsWith('Map') || base === 'Entry' ? { K: first, V: second }
            : ['Stream', 'Optional', 'Comparator'].includes(base) ? { T: first } : { E: first };
        if (base === 'StringBuffer') bindings.StringBuilder = 'StringBuffer';
        if (base === 'array') bindings.array = receiver.type;
        return [definitions].flat().map(definition => {
            const sig = definition.replace(/\b(?:[EKVT]|StringBuilder|array)\b/g, key => bindings[key] || key);
            const start = sig.indexOf('(');
            return { ret: sig.slice(0, start), params: javaParameters(sig.slice(start + 1, -1)) };
        });
    }

    function* javaMethodDeclarations(code) {
        const declarations = /\b([\w$.]+(?:\s*<[^;{}()=]+>)?(?:\s*\[\s*\])*)\s+([\w$]+)\s*\(([^(){};]*)\)\s*(?:throws\s+[\w$.,\s]+)?\{/g;
        for (const match of code.matchAll(declarations)) {
            if (/^(?:new|return|else|public|private|protected)$/.test(match[1])) continue;
            yield { start: match.index, ret: match[1], name: match[2], parameters: match[3] };
        }
    }

    // Include helper methods declared elsewhere in Solution, even below the cursor.
    function javaLocalOverloads(code, name) {
        const results = [];
        for (const method of javaMethodDeclarations(code)) {
            if (method.name !== name) continue;
            const params = javaParameters(method.parameters).map(p => p.replace(/\s+/g, ' '));
            results.push({ ret: method.ret, params });
        }
        return results;
    }

    function javaArgumentType(arg, varTable) {
        if (arg.startsWith('"')) return 'String';
        if (arg.startsWith("'")) return 'char';
        if (/^-?\d[\d_]*[lL]$/.test(arg)) return 'long';
        if (/^-?\d[\d_]*$/.test(arg)) return 'int';
        if (/^-?\d+\.\d+$/.test(arg)) return 'double';
        if (/^(true|false)$/.test(arg)) return 'boolean';
        const type = varTable.get(arg)?.type || arg.match(/^new\s+([\w$.]+(?:\s*\[[^\]]*\])*)/)?.[1];
        if (type) return type.replace(/<.*>/, '').replace(/\s+/g, '').replace(/\[[^\]]*\]/g, '[]');
    }

    const JAVA_BOXED_TYPES = {
        int: 'Integer', long: 'Long', double: 'Double', float: 'Float', boolean: 'Boolean',
        char: 'Character', short: 'Short', byte: 'Byte'
    };

    function rankJavaOverloads(overloads, args, varTable) {
        const current = args.length - 1;
        const types = args.map(arg => javaArgumentType(arg, varTable));
        const ranked = [];
        for (const signature of overloads) {
            const { params } = signature;
            const variadic = params.at(-1)?.includes('...');
            if (!variadic && current >= params.length && (current > 0 || args[0])) continue;
            // Prefer a matching argument type, then the shortest applicable overload.
            let score = -Math.abs(params.length - args.length);
            for (let i = 0; i < types.length; i++) {
                if (!types[i]) continue;
                const param = params[Math.min(i, params.length - 1)];
                const expected = param.replace(/\s+[\w$]+$/, '').replace(/<.*>/, '').replace('...', '');
                if (expected === types[i]) score += 10;
                else if (expected === JAVA_BOXED_TYPES[types[i]] || types[i] === JAVA_BOXED_TYPES[expected]) score += 9;
                else if (expected === 'CharSequence' && types[i] === 'String') score += 8;
                else if (expected === 'Object' || /^[A-Z]$/.test(expected)) score += 1;
                else if (types[i].endsWith('[]') && /^(?:Object|T|U)\[\]$/.test(expected)) score += 2;
            }
            ranked.push({ signature, score });
        }
        return ranked.sort((a, b) => b.score - a.score).map(entry => entry.signature);
    }

    function javaCallSignatures(call, index) {
        const { varTable, maskedCode } = index;
        const { target, name, args, constructorType } = call;
        let label = name;
        let overloads;
        if (constructorType) {
            label = 'new ' + constructorType;
            overloads = javaOverloads({ type: constructorType }, null, true);
        } else if (target && !/\bthis$/.test(target)) {
            const receiver = resolveJavaReceiver(target, varTable);
            if (!receiver) return [];
            const base = normalizeJavaType(receiver.type);
            label = (base === 'Entry' ? 'Map.Entry' : base) + '.' + name;
            overloads = javaOverloads(receiver, name);
        } else {
            overloads = javaLocalOverloads(maskedCode, name);
        }

        return rankJavaOverloads(overloads, args, varTable).map(sig => ({ ...sig, label }));
    }

    function javaSignatureHelp(call, index) {
        const signatures = javaCallSignatures(call, index).map(({ label, ret, params }) => ({
            label: label + '(' + params.join(', ') + ')' + (ret ? ' → ' + ret : ''),
            parameters: params.map(param => ({ label: param })),
            activeParameter: Math.max(0, Math.min(call.args.length - 1, params.length - 1))
        }));
        if (!signatures.length) return null;
        return {
            value: { signatures, activeSignature: 0, activeParameter: signatures[0].activeParameter },
            dispose() {}
        };
    }

    function registerJavaSignatureHelp(monaco, getIndex) {
        monaco.languages.registerSignatureHelpProvider('java', {
            signatureHelpTriggerCharacters: ['(', ','],
            signatureHelpRetriggerCharacters: [')'],
            provideSignatureHelp(model, position) {
                const prefix = model.getValueInRange({
                    startLineNumber: 1, startColumn: 1,
                    endLineNumber: position.lineNumber, endColumn: position.column
                });
                const call = javaCallAtCursor(prefix);
                return call ? javaSignatureHelp(call, getIndex(model, true)) : null;
            }
        });
    }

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

            console.log('%c[LeetFill] v1.0.10 %cC++ | Java 21 | Python — method completion, snippets, headers, signatures, punctuation diagnostics loaded.',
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

# JSON to CSV

Paste a JSON object, an array of objects, or newline-delimited JSON (NDJSON).
Choose the delimiter, whether to include column headers, and whether to quote
every cell. The output uses CRLF record separators.

Nested object keys become dotted column names, and array positions use square
brackets. For example, `{"user":{"name":"Alice"},"tags":["new"]}` produces
`user.name` and `tags[0]` columns.

Columns are collected across all records in first-encountered order. Missing
values and null values become empty cells. JSON keys such as `__proto__`,
`constructor`, and `toString` are treated as ordinary data.

For example, this input

```json
[{ "toString": "label" }, { "name": "Alice" }]
```

produces

```csv
toString,name
label,
,Alice
```

Cells containing the delimiter, a double quote, or a line break are quoted.
Double quotes inside a quoted cell are doubled.

Run the conversion tests from the repository root.

```sh
npm test -- --run src/pages/tools/json/json-to-csv/service.test.ts
```

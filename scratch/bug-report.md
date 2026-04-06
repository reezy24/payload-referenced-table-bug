# Bug: Array field named `numbers` causes `TypeError: Cannot read properties of undefined (reading 'referencedTable')`

## Environment

- Payload CMS 3.81.0
- `@payloadcms/db-vercel-postgres` 3.81.0
- `drizzle-orm` 0.44.7
- PostgreSQL 18.3

## Description

When a Payload CMS collection has an array field named `numbers`, any query against that collection throws:

```
TypeError: Cannot read properties of undefined (reading 'referencedTable')
    at normalizeRelation (drizzle-orm/src/relations.ts:572)
    at PgDialect.buildRelationalQueryWithoutPK (drizzle-orm/src/pg-core/dialect.ts:1283)
```

The same issue occurs with an array field named `texts`.

## Root cause

The bug is in Payload's `@payloadcms/drizzle` package (`packages/drizzle/src/find/buildFindManyArgs.ts`, lines 100-128).

Payload uses a naming convention where `hasManyNumber` fields (number fields with `hasMany: true`) get a dedicated table named `${collectionTable}_numbers` and a drizzle relation keyed `_numbers`. Similarly, `hasManyText` fields get `${collectionTable}_texts` / `_texts`.

When building a `find` query, `buildFindManyArgs` checks whether these tables exist to decide whether to include the `_numbers` / `_texts` relations in drizzle's `with` clause:

```ts
// buildFindManyArgs.ts line 110
if (adapter.tables[`${tableName}_numbers`] && withTabledFields.numbers) {
  result.with._numbers = { ... }
}
```

However, an **array field** named `numbers` also creates a table called `${collectionTable}_numbers` — but its drizzle relation is keyed as `numbers`, not `_numbers`. The table existence check is a false positive: it matches the array sub-table and incorrectly adds `_numbers` to the `with` clause.

When drizzle resolves the query, it looks up `tableConfig.relations['_numbers']`, which doesn't exist (only `'numbers'` does), resulting in `undefined`. It then calls `normalizeRelation(schema, tableNamesMap, undefined)`, which tries to access `undefined.referencedTable` and throws the TypeError.

## Minimal reproduction

```ts
// src/collections/Draws.ts
import type { CollectionConfig } from 'payload'

export const Draws: CollectionConfig = {
  slug: 'draws',
  fields: [
    {
      name: 'numbers',  // <-- this name triggers the bug
      type: 'array',
      required: true,
      fields: [
        {
          name: 'drawPosition',
          type: 'number',
          required: true,
          min: 1,
        },
      ],
    },
  ],
}
```

Any `payload.find({ collection: 'draws' })` call will throw.

## Workaround

Rename the array field to something that doesn't collide with the internal suffix convention — e.g. `drawNumbers` instead of `numbers`.

## Suggested fix

In `buildFindManyArgs.ts`, replace the table existence checks with relation existence checks:

```ts
// Before (buggy):
if (adapter.tables[`${tableName}_numbers`] && withTabledFields.numbers) {

// After (fixed):
if (adapter.rawRelations[tableName]?.['_numbers'] && withTabledFields.numbers) {
```

Apply the same pattern for `_texts` and `_rels`.

Alternative fix: highlight in the documentation that the words `numbers`, `texts` and `rels` cannot be used as field names.
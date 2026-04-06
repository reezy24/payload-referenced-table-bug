trying to fix "TypeError: Cannot read properties of undefined (reading 'referencedTable')"

which seems to occur with something to do with a collection with an array field

but it's not exactly that - i had something like this before:

```js
import type { CollectionConfig } from 'payload'

export const Draws: CollectionConfig = {
  slug: 'draws',
  fields: [
    {
      name: 'numbers',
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

which worked on a fresh db. but then when i did this:
```js
import type { CollectionConfig } from 'payload'

export const Draws: CollectionConfig = {
  slug: 'draws',
  admin: {
    useAsTitle: 'reference',
  },
  timestamps: true,
  fields: [
    {
      name: 'drawDate',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'reference',
      type: 'text',
    },
    {
      name: 'numbers',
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

i got the error

and then when i commented out the new fields in order to revert to the previous collection state, i _got the same error_, which tells me there's some form of cache that isn't being cleared.

i've tried deleting both the .next dir and node_modules, as well as `docker compose down -v` to completely wipe the postgres volume, but that doesn't seem to resolve the error once it starts appearing. 

is there something else cached to do with drizzle / payload that i haven't managed to bust yet?
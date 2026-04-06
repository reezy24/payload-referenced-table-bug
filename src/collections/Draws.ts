import type { CollectionConfig } from 'payload'

export const Draws: CollectionConfig = {
  slug: 'draws',
  fields: [
    {
      name: 'numbers', // this causes the bug (rename it to "drawNumbers" and it works)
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

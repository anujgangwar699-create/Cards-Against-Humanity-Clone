// @ts-nocheck
import { buildConfig } from 'payload/config';
import path from 'path';

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: 'users',
  },
  collections: [
    {
      slug: 'users',
      auth: true,
      admin: {
        useAsTitle: 'email',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
        },
      ],
    },
    {
      slug: 'products',
      admin: {
        useAsTitle: 'name',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
        },
        {
          name: 'price',
          type: 'text',
          required: true,
        },
        {
          name: 'category',
          type: 'select',
          options: [
            { label: 'Main Game', value: 'Main Game' },
            { label: 'Expansion', value: 'Expansion' },
            { label: 'Bundle', value: 'Bundle' },
            { label: 'Family', value: 'Family' },
          ],
        },
        {
          name: 'medusa_id',
          type: 'text',
          admin: {
            readOnly: true,
          },
        },
      ],
      hooks: {
        afterChange: [
          async ({ doc, operation }) => {
            if (operation === 'create' || operation === 'update') {
              // Sync to Medusa
              await fetch(`${process.env.MEDUSA_URL}/api/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ source: 'payload', data: doc })
              });
            }
          },
        ],
      },
    },
    {
      slug: 'page-content',
      fields: [
        {
          name: 'key',
          type: 'text',
          required: true,
          unique: true,
        },
        {
          name: 'value',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
});

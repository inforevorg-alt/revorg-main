const { z } = require('zod');

const categoryValidator = z.object({
  body: z.object({
    name: z.string().min(2, 'Category name is required'),
    description: z.string().optional(),
    image: z.string().optional(),
    status: z.enum(['Active', 'Inactive']).optional(),
    subcategories: z
      .array(
        z.object({
          name: z.string(),
          slug: z.string().optional(),
        })
      )
      .optional(),
  }),
});

module.exports = { categoryValidator };

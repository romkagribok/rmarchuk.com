import type { Access } from 'payload'

export const owner: Access = ({ req }) => req.user?.collection === 'users'

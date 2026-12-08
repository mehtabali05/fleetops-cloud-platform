import * as schema from './src/schemas/schema';
console.log('Schema imported successfully');
console.log('Tables:', Object.keys(schema).filter(k => k !== 'relations'));

import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  try {
    const payload = await getPayload({ config })
    console.log('Payload initialized successfully')

    const adapter = payload.db as any

    // Dump rawRelations for draws
    console.log('\n=== rawRelations for draws ===')
    console.log(JSON.stringify(adapter.rawRelations['draws'], null, 2))

    // Dump all relation keys for draws
    console.log('\n=== drizzle relations for draws ===')
    const drawsRelations = adapter.relations['relations_draws']
    if (drawsRelations) {
      // The config function generates the actual relations
      const configFn = drawsRelations.config
      console.log('relations config fn exists:', !!configFn)
    }

    // Show all table names
    console.log('\n=== all table names ===')
    console.log(Object.keys(adapter.tables))

    // Show all rawRelation keys
    console.log('\n=== all rawRelation table keys ===')
    console.log(Object.keys(adapter.rawRelations))

    // For each rawRelation for draws, show the keys
    for (const tableName in adapter.rawRelations) {
      if (tableName.includes('draw')) {
        console.log(`\n=== rawRelations[${tableName}] keys ===`)
        console.log(Object.keys(adapter.rawRelations[tableName]))
      }
    }

    // Check if the schema has the relation
    console.log('\n=== schema keys (draws-related) ===')
    for (const key in adapter.schema) {
      if (key.includes('draw')) {
        console.log(key, typeof adapter.schema[key])
      }
    }

    // Try a simple find to trigger the query path
    const result = await payload.find({ collection: 'draws', limit: 1 })
    console.log('Find result:', result)

    process.exit(0)
  } catch (err) {
    console.error('Error:', err)
    process.exit(1)
  }
}

main()

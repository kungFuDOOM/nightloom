// A stand-in for a Cloudflare D1 binding on Node's SQLite, for the unit
// tests and for trying the leaderboard on a local preview.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'

export function database(file=':memory:',schemas=['play','race','attempts']){
  const sql=new DatabaseSync(file)
  for(const schema of schemas)sql.exec(readFileSync(new URL('../worker/'+schema+'.sql',import.meta.url),'utf8'))
  const db={
    prepare(query){
      let args=[]
      const statement={
        bind(...values){args=values;return statement},
        async run(){return {success:true,meta:{changes:Number(sql.prepare(query).run(...args).changes)}}},
        async all(){return {success:true,results:sql.prepare(query).all(...args)}},
        async first(){return sql.prepare(query).get(...args)??null}
      }
      return statement
    }
  }
  return {db,sql}
}

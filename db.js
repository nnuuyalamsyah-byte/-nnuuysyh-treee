const path=require('path'),fs=require('fs'),Database=require('better-sqlite3');
const ROOT=path.join(__dirname,'..');fs.mkdirSync(path.join(ROOT,'database'),{recursive:true});fs.mkdirSync(path.join(ROOT,'uploads'),{recursive:true});
const db=new Database(path.join(ROOT,'database','data.db'));db.pragma('journal_mode=WAL');
db.exec(`create table if not exists admin(id integer primary key,username text unique,hash text);
create table if not exists sessions(token text primary key,csrf text,last integer);
create table if not exists attempts(key text primary key,n integer,until integer);
create table if not exists kv(k text primary key,v text)`);
module.exports={db,ROOT};

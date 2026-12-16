const {execFileSync}=require('node:child_process')
for(let file of ['build.cjs','checks.cjs','balance.cjs']){
 console.log('Running',file)
 execFileSync(process.execPath,[file],{stdio:'inherit'})
}

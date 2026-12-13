import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'
mkdirSync('../review',{recursive:true})
for(const id of ['thalia','thalia-lite']){
 const report=await validator.validateBytes(new Uint8Array(readFileSync('public/'+id+'.glb')),{uri:id+'.glb',maxIssues:0,writeTimestamp:false})
 const {numErrors,numWarnings,numInfos,numHints,messages}=report.issues
 console.log(id,report.validatorVersion,{numErrors,numWarnings,numInfos,numHints},messages.slice(0,4))
 writeFileSync('../review/'+id+'-validation.json',JSON.stringify(report,null,2))
 assert.equal(numErrors,0,id+' validation errors')
 assert.equal(numWarnings,0,id+' validation warnings')
 assert.equal(numHints,0,id+' buffer target hints')
}

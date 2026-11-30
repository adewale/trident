import hashlib,importlib.metadata,inspect,json,pathlib,sys
import termaid
requests=json.loads(pathlib.Path(sys.argv[1]).read_text())
rows=[]
for source in requests:
 rendered=termaid.render(source['source'])
 rows.append({**source,'returnedType':type(rendered).__name__,'characters':len(rendered),'nonWhitespaceCharacters':len(''.join(rendered.split())),'output':rendered,'typeProblem':termaid.type_problem(source['source'])if hasattr(termaid,'type_problem')else None})
module=pathlib.Path(termaid.__file__)
print(json.dumps({'version':importlib.metadata.version('termaid'),'python':sys.executable,'publicCall':'termaid.render(source), no keyword arguments; identical to Trident public terminal worker','renderSignature':str(inspect.signature(termaid.render)),'module':str(module),'moduleSha256':hashlib.sha256(module.read_bytes()).hexdigest(),'rows':rows},indent=2))

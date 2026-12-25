from nbclient import NotebookClient
import nbformat as nb
n=nb.v4.new_notebook(metadata=dict(kernelspec=dict(name='python3',display_name='Python 3',language='python')))
for block in open('analysis.py').read().split('# %% ')[1:]:
 title,code=block.split('\n',1)
 n.cells.extend([nb.v4.new_markdown_cell('## '+title),nb.v4.new_code_cell(code.strip())])
import io,contextlib,base64
namespace={}
for j,c in enumerate(n.cells[1::2],1):
 buf=io.StringIO()
 with contextlib.redirect_stdout(buf):exec(c.source,namespace)
 c.execution_count=j
 if buf.getvalue():c.outputs.append(nb.v4.new_output('stream',name='stdout',text=buf.getvalue()))
 if 'savefig' in c.source:c.outputs.append(nb.v4.new_output('display_data',data={'image/png':base64.b64encode(open('Performance.png','rb').read()).decode()}))
nb.validate(n)
nb.write(n,'Glossera.ipynb')

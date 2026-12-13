"""Compare the full body, then the forequarters at 120 Hz on both leads."""
import json, sys
from pathlib import Path

folder = Path(sys.argv[1])
def read(name):
    return json.loads((folder / (name + '.json')).read_text())

def count(rows):
    def group(i):
        return {key: sum(row[key][i] for row in rows) for key in ('compress', 'stretch')}
    return dict(poses=len(rows), elbow=group(4), forearm=group(3), shoulder=group(5),
                outside=sum(sum(row['compress']) + sum(row['stretch']) for row in rows),
                tiny=sum(row['tiny'] for row in rows), peak=max(row['peak'] for row in rows))

def measure(model, landing):
    rows = model['samples']
    data = dict(edges=sum(model['totals']), overall=count(rows))
    if landing:
        for name in ['balanced', 'deep', 'balanced-left', 'deep-left']:
            group = [row for row in rows if row['id'] == name]
            assert [row['tick'] for row in group] == list(range(840, 917))
            first = next(row for row in group if row['mask'] & 10)
            assert first['mask'] == (8 if name.endswith('-left') else 2)
            data[name] = dict(contact=first['tick'], overall=count(group),
                              load=count([r for r in group if r['mask'] & 10]))
        data['loaded'] = count([r for r in rows if r['mask'] & 10])
        data['reach'] = count([r for r in rows if r['tick'] < data[r['id']]['contact']])
    else:
        for name in ['balanced', 'deep']:
            data[name] = count([r for r in rows if r['id'] == name and r['tick'] == 874])
    return data

results = {}
for title, suffix in [('body', ''), ('landing', '-land')]:
    prior, current = read('prior' + suffix), read('current' + suffix)
    assert len(prior) == len(current) == 3
    results[title] = {}
    for a, b in zip(prior, current):
        assert all(a[key] == b[key] for key in ['names', 'mode', 'totals'])
        def states(item):
            return [(s['id'], s['tick'], s.get('lead'), s.get('mask')) for s in item['samples']]
        assert states(a) == states(b)
        x, y = measure(a, suffix), measure(b, suffix)
        results[title][a['mode']] = dict(prior=x, current=y)
        assert y['overall']['outside'] < x['overall']['outside']
        if suffix:
            assert y['loaded']['elbow']['compress'] < x['loaded']['elbow']['compress']
        else:
            assert y['overall']['elbow']['compress'] < x['overall']['elbow']['compress']
print(json.dumps(results, indent=2))

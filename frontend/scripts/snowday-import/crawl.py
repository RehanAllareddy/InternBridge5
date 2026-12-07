import re, json, time, urllib.request, concurrent.futures as cf, os, sys
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
urls=[l.strip() for l in open('urls.txt') if l.startswith('learning-opportunities/')]
done={}
if os.path.exists('raw.jsonl'):
    for l in open('raw.jsonl'): done[json.loads(l)['page']]=1
todo=[u for u in urls if u not in done]
def get(u):
    for attempt in range(3):
        try:
            req=urllib.request.Request('https://www.snow.day/'+u,headers={'User-Agent':UA})
            s=urllib.request.urlopen(req,timeout=30).read().decode('utf8','ignore')
            m=re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>',s,re.S)
            lo=json.loads(m.group(1))['props']['pageProps']['initialLearningOpportunity']['learningOpportunity']
            return {'page':u,'name':lo.get('name'),'url':lo.get('url'),'provider':(lo.get('provider') or {}).get('name'),
              'type':lo.get('type'),'archived':lo.get('archivedAt'),'grades':lo.get('eligibleGrades'),'seasons':lo.get('seasons'),
              'interests':[i['name'] for i in lo.get('interests') or []],'selective':lo.get('isHighlySelective'),
              'deadlines':[{'d':x.get('description'),'date':x.get('date')} for x in lo.get('deadlines') or []],
              'sessions':[{'type':x.get('locationType'),'loc':(x.get('location') or {}).get('name'),'start':x.get('startDate'),'end':x.get('endDate')} for x in lo.get('sessions') or []]}
        except Exception as e:
            err=str(e); time.sleep(3*(attempt+1))
    return {'page':u,'error':err}
with open('raw.jsonl','a') as f, cf.ThreadPoolExecutor(3) as ex:
    for i,r in enumerate(ex.map(lambda u:(time.sleep(0.4),get(u))[1],todo)):
        f.write(json.dumps(r)+'\n'); f.flush()
        if i%100==0: print(i,len(todo),flush=True)
print('DONE',flush=True)

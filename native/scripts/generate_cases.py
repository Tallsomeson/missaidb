"""Build the 12 original, entirely synthetic cases used by MissAI.

No content represents a real missing person, journalist source, incident or company.
Never turn these fixtures into real-world operational case data.
"""
from __future__ import annotations
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'scenarios'
OUT.mkdir(exist_ok=True)

# Each scenario includes a coherent narrative, contradictory eyewitness or document
# testimony, evidence provenance, a duplicate-origin trap, and an adjudication caveat.
SCENARIOS = [
 dict(slug='aurora-terminal', title='The Aurora Terminal', category='Humanitarian review', accent='#FF7058', risk='High sensitivity · synthetic adult',
  setting='Fictional city of Bellhaven · autumn evening', subject='The whereabouts of a fictional adult after a transit disruption',
  synopsis='A 28-year-old adult named Mara Vale was last confirmed leaving a community workshop. Four apparent sightings came in over three hours. The dramatic coincidence of a red jacket has drawn a crowd of online tipsters, but two reports are copies of one original photograph. Witnesses remember different times, and one may have mistaken a hospital shuttle for a regular bus.',
  opening='The case arrives as a stack of witness notes, transit records, and screenshot reposts. A reporter says three people saw Mara at the terminal; the original sources show something less certain. The family does not want a public map or identification speculation. Review is limited to this invented case.',
  witnesses=[('Nadia', 'I heard the closing announcement at the terminal around six ten. A person in a red jacket crossed toward the shuttle platform. I never saw their face.'),('Oren','My phone timestamp says 18:15, but my clock was running five minutes fast after the battery swap. I described a red jacket, not Mara.'),('Priya','The clinic log shows an adult arriving at 19:05; it does not contain a name. I did not personally see Mara.'),('Sol','My summary was based on the staff notebook. I did not see an additional person leave the terminal.'),('Reporter','I forwarded the phone picture and quoted the clinic register. Neither is my original observation.')],
  observations=[('18:10','Terminal loudspeaker account','Nadia','North concourse',0,0),('18:15','Red-jacket phone photograph','Oren','Bus bay',1,1),('18:18','Second social repost of red-jacket image','Social repost','Bus bay',2,2),('19:05','Unidentified visitor recorded by clinic desk','Priya','Clinic reception',3,3),('18:07','Terminal staff follow-up paraphrases notebook','Sol','North concourse',4,4),('18:22','Third repost recycles bus-bay photograph','Reporter','Bus bay',5,5),('19:12','Local blog quotes unnamed clinic entry','Reporter','Clinic reception',6,6)],
  sources=[('Witness intake notebook','direct interview',None),('Original cellphone image metadata','original artifact',None),('Community post sharing original photo','repost',1),('Clinic front desk daybook','institutional record',None),('Terminal shift summary of witness notebook','derivative record',0),('Second repost of phone photograph','repost',2),('Local blog quoting clinic book','repost',3)],
  claims=[('The terminal and bus photo are independent evidence of Mara.','Caution: neither shows identification and the two references share a subject cue.',[0,1],[1]),('The clinic arrival identifies Mara.','An unnamed log does not establish identity.',[3],[]),('Five independent witnesses confirm Mara’s route.','Witness names, repost counts and evidence origins must not be conflated.',[0,1,2,4,5,6],[])],
  reveal='Seven reports involve five named witness or reporter roles but trace to only three originating source lineages: the intake notebook, Oren’s photograph and the clinic register. Reposts are not fresh corroboration. The clinic visitor is unnamed, Nadia never identified Mara by face, and clock offset remains unresolved.'),
 dict(slug='paper-lantern',title='The Paper Lantern Ledger',category='Investigative journalism',accent='#F2B45B',risk='Public procurement · fictional',
  setting='Fictional East Quay council · fiscal quarter',subject='An apparent vendor network in fictional municipal procurement',
  synopsis='Three vendors bid on a library refurbishment. A researcher notices that two invoices have nearly identical footer text, while a source claims the bids were independent. A third-party transcription service introduced one wrong digit in the project number. A shared address points to a registered agent, not necessarily common ownership.',
  opening='The procurement folder seems to prove a rigged contract. In fact, two impressive screenshots derive from one leaked scan, and the shared address is a serviced office. MissAI must uncover documentary dependencies without treating similarity as guilt.',
  witnesses=[('Lena','I copied the invoice footer from the tender pack. The second supplier might use the same template; I do not know who owns them.'),('Tarek','The reference is PL-417, not PL-471. I corrected the OCR in my notebook after checking the original paper.'),('Ivo','The council board approved the project before the bids, but I cannot say who wrote the specification.')],
  observations=[('09:20','Council tender first published','Ivo','Council archive',0,0),('10:05','Supplier A invoice footer matches sample','Lena','Office archive',1,1),('10:12','Screenshot with identical footer circulated','Repost','Reporter inbox',2,2),('11:30','Vendor address matches another bidder','Registry extract','Registry portal',3,3),('11:42','OCR number mismatch found','Tarek','Scanning desk',4,4)],
  sources=[('Public tender archive','official document',None),('Invoice master PDF','original document',None),('Forwarded screenshot of master PDF','repost',1),('Fictional business register','registry',None),('OCR correction log','manual verification',None)],
  claims=[('Two identical invoices prove collusion.','Template similarity is not proof of control or coordination.',[1,2],[]),('Both bidders operate from the same company headquarters.','The address is a shared company-service office.',[3],[]),('Project PL-471 received funds.','Original paper identifies project PL-417.',[4],[2])],
  reveal='The copy of the invoice was counted twice. Address overlap is a lead rather than proof. The OCR swapped 417/471, risking linkage to the wrong contract. The strongest next step is primary invoice verification, not an allegation.'),
 dict(slug='harbour-ash',title='Harbour Ash',category='Emergency reporting',accent='#8BD3C7',risk='Emergency timeline · fictional',
  setting='Fictional Port Ash · storm evacuation',subject='Conflicting ferry manifest and evacuation observations',
  synopsis='Witnesses disagree whether the last ferry departed before the siren. A video uploaded at 21:10 was filmed at 20:35, and a newspaper photo uses the same frame. The passenger manifest counts issued tickets, not boarded passengers.',
  opening='Emergency volunteers need a careful record of what was observed and what remains unverified. An apparent three-source confirmation of a departure time collapses once the video origin and upload timestamps are separated.',
  witnesses=[('Bela','I saw the vessel at the west pier after the siren. I cannot say whether it was departing or turning around.'),('Chen','The video I posted at nine ten was recorded before the power went off. My upload time is not the filming time.'),('Davi','Our ticket count includes people who never boarded when the line closed.')],
  observations=[('20:24','Siren activation in control-room entry','Log','Signal tower',0,0),('20:35','Ferry maneuver captured on video','Chen','West pier',1,1),('21:10','Video posted with later publication time','Platform','Media desk',2,2),('20:40','Ferry listed with ticket count 62','Davi','Terminal office',3,3),('21:12','Newspaper still copied from posted clip','News desk','Media desk',4,4)],
  sources=[('Siren control-room ledger','primary log',None),('Original video from Chen','original media',None),('Social mirror of Chen clip','repost',1),('Ticket issue register','primary document',None),('Newspaper image of same frame','repost',2)],
  claims=[('The ferry departed at 21:10.','21:10 was a publication time, not capture time.',[1,2,4],[]),('62 passengers boarded.','A ticket count is not a boarding count.',[3],[]),('Three independent sources captured the departure.','The media reports inherit one original video.',[1,2,4],[])],
  reveal='Two derivative video posts trace back to Chen’s single original recording. Publication time differs from filming time. Tickets issued cannot establish passenger count, and a vessel maneuver does not prove departure.'),
 dict(slug='winter-platform',title='The Winter Platform',category='Research investigation',accent='#7CA9ED',risk='Witness reliability · fictional',
  setting='Fictional Briarline station · cold December',subject='Train departure reconstructed from inconsistent clocks',
  synopsis='A train delay incident produces a ticket scan, two wristwatch accounts and a station photograph. Each witness reports a different departure minute. The station clock had been stopped during repairs, while the camera recorded UTC and the notes were in local time.',
  opening='The mystery is temporal rather than personal. What seems like a falsified official schedule may be three perfectly genuine observations made using incompatible time bases.',
  witnesses=[('Emi','I noted 07:55 from the platform clock. Later I learned the clock was stuck.'),('Flor','My watch read 08:04 when the last train cleared the bridge; it was synchronized the prior week.'),('Gari','The camera stamp is UTC. I wrote it into my witness note as local time by mistake.')],
  observations=[('07:55','Platform clock appears frozen','Emi','East platform',0,0),('08:04','Watch records passing train','Flor','Bridge',1,1),('07:04','CCTV frame copied with UTC stamp','Gari','Station control',2,2),('08:14','Delay notice issued','Station board','Booking office',3,3),('08:06','Social claim recirculates clock photo','Public repost','East platform',4,4)],
  sources=[('Maintenance notice and stopped clock','maintenance document',None),('Flor handwritten note','direct witness',None),('CCTV UTC original','original video',None),('Station service notice','official record',None),('Copy of clock photograph','repost',0)],
  claims=[('A CCTV discrepancy proves the official time was fabricated.','CCTV is UTC and journal notes are local.',[1,2],[]),('Two independent photographs confirm 07:55.','Second account reuses the same clock source.',[0,4],[]),('The train left at exactly 08:04.','An individual wristwatch observation carries uncertainty.',[1],[])],
  reveal='Clock repair records explain 07:55. The CCTV discrepancy is a timezone-conversion error. No exact departure can be certified without reconciling these time systems.'),
 dict(slug='blue-clinic',title='The Blue Clinic Stockbook',category='Health logistics research',accent='#B7A4EE',risk='Medical context · no patient data',
  setting='Fictional Blue Clinic · monthly delivery',subject='Missing medical stock or a clerical count discrepancy',
  synopsis='A clinic ledger records a shortage of ten boxes, while delivery paperwork shows a different package count. A photographed carton label appears on two independent messages. One supplier used units of packs while the clinic counted boxes.',
  opening='A rapid investigation could falsely blame a staff member. TraceGraph instead records the unit mismatch, keeps allegations as unreviewed claims, and follows photographs to a common source.',
  witnesses=[('Hadi','I counted 14 boxes at the storage door, but the courier said each master carton held multiple smaller packs.'),('Iris','The delivery sheet has 24 packs, not 24 boxes.'),('Juno','My photo was forwarded twice without my explanation of the units.')],
  observations=[('10:10','Storage room box count noted','Hadi','Store room',0,0),('10:12','Delivery receipt lists 24 packs','Iris','Goods gate',1,1),('10:22','Photo of blue carton label posted','Juno','Goods gate',2,2),('10:25','Forwarded carton label treated as separate arrival','Forwarder','Team chat',3,3),('11:05','Stock spreadsheet flags ten-unit shortage','System','Inventory office',4,4)],
  sources=[('Stockbook handwritten page','primary record',None),('Delivery receipt original','primary record',None),('Juno original carton photograph','original image',None),('Forward of Juno photo','repost',2),('Spreadsheet import','derived record',1)],
  claims=[('Ten boxes were stolen.','The unit mismatch is unresolved and cannot substantiate an accusation.',[0,1,4],[]),('Two staff witnessed duplicate deliveries.','Photographs share one original.',[2,3],[]),('The supplier delivered 24 boxes.','The receipt says packs, not boxes.',[1],[0])],
  reveal='Mixed units create an apparent discrepancy. The duplicate photo inflates confirmation. No allegation should be escalated without reconciliation of carton/pack/box units.'),
 dict(slug='riverbend',title='Riverbend Relief Convoy',category='Humanitarian logistics',accent='#8FB78F',risk='Aid movement · no live tracking',
  setting='Fictional Riverbend county · flash floods',subject='Aid convoy arrival and route accounting',
  synopsis='Delivery teams report different arrival times because the route was diverted after a bridge closure. A volunteer’s map uses the old route, and two copied status notes are counted as separate eyewitness accounts.',
  opening='The document trail offers several plausible explanations without revealing a real convoy or private recipient locations.',
  witnesses=[('Kira','The bridge gate was closed by 13:50; the delivery lorry could not pass.'),('Luan','I saw a blue lorry at the north depot after 15:00, but do not know if it was the relief truck.'),('Miko','The driver sent one message; I forwarded it with an old route map attached.')],
  observations=[('13:50','Bridge marked closed','Kira','West bridge',0,0),('14:05','Delivery dispatch confirms diversion','Dispatch','Field office',1,1),('14:07','Forwarded dispatch message enters log','Miko','Field office',2,2),('15:10','Blue lorry at north depot','Luan','North depot',3,3),('15:45','Delivery receipt signed at community hub','Receiving team','Community hub',4,4)],
  sources=[('County bridge closure bulletin','official record',None),('Driver dispatch message','primary communication',None),('Forwarded driver dispatch','repost',1),('Volunteer eyewitness note','interview',None),('Delivery receipt','document',None)],
  claims=[('Two dispatchers independently confirmed the route.','Second account is a forwarded original.',[1,2],[]),('The 15:10 blue vehicle was the aid truck.','Color and approximate location are inadequate identification.',[3],[]),('The convoy used the bridge after it was closed.','Old map may be the source of route confusion.',[0,1,2],[])],
  reveal='The old map and forwarded message explain apparent divergence. Nothing establishes that the blue lorry was the convoy. Final signed receipt is stronger evidence for arrival than speculative route identity.'),
 dict(slug='archive-echo',title='Archive Echo',category='Historical journalism',accent='#D6A5AE',risk='Oral history · fictional names',
  setting='Fictional regional archives · two translations',subject='One historical speech transcribed into three “witnesses”',
  synopsis='An oral history appears in a bilingual transcript, a translated newspaper quotation, and a later family booklet. Different spellings of the central name make it look as if three people were interviewed. All texts derive from one 1979 reel. A caption date was altered by an editor without documenting why.',
  opening='This case asks whether copied quotations and translated names should be represented as multiple independent people or as variants of a source whose interpretation is uncertain.',
  witnesses=[('Archivist','The reel label says 1979. I did not date the events described inside it.'),('Translator','I rendered Mpho as Mphoh in English. They refer to the same phonetic name in my transcript.'),('Editor','I changed 1979 to 1981 in the caption because the booklet mentioned a flood. It was not documented.')],
  observations=[('10:00','Original reel accessioned by archive','Archivist','Tape vault',0,0),('10:15','Translation version introduces Mphoh spelling','Translator','Translation desk',1,1),('11:00','Newspaper reprints translated excerpt','Editorial desk','News archive',2,2),('11:10','Family booklet changes date to 1981','Editor','Local library',3,3),('12:00','Reel metadata checked against label','Archive reviewer','Tape vault',4,4)],
  sources=[('1979 oral reel accession','original recording',None),('Bilingual translation of original reel','translation',0),('Newspaper copy of translation','repost',1),('Family booklet excerpt','repost',2),('Reel label verification sheet','document',0)],
  claims=[('Mpho and Mphoh are different speakers.','No independent proof; translation spelling may explain difference.',[0,1,2],[]),('Three independent interviews report the flood.','Every quote traces to the same reel.',[1,2,3],[]),('Events occurred in 1981.','1981 is a later editorial choice, not an original date.',[0,3],[])],
  reveal='Three texts all originate from one reel, while the variation in name spelling is a translation issue. The 1981 event date is unsupported and must not overwrite the primary accession year.'),
 dict(slug='glasshouse',title='The Glasshouse Abstract',category='Research integrity',accent='#86C8E7',risk='Academic research · fictional',
  setting='Fictional Glasshouse University · conference review',subject='Potential dataset reuse and duplicated scientific citations',
  synopsis='Two abstracts report similar results, but both cite a common preprint. An assistant misread a chart legend and described an increased rate as a decline. The time of analysis differs from the publication date and the underlying dataset identifier changed by one character.',
  opening='The review team wants to identify source dependencies and possible transcription errors before making reputational allegations.',
  witnesses=[('Neri','I copied the result from the conference abstract, not the raw data.'),('Ola','The graph legend used reverse colors in the PDF proof. We issued a corrected figure.'),('Paz','Dataset A06 and A0G were confused by OCR; the document needs direct visual verification.')],
  observations=[('09:00','Original preprint released','Repository','Preprint index',0,0),('09:30','Conference abstract repeats estimate','Neri','Event archive',1,1),('09:31','Poster summary shares same estimate','Poster desk','Event archive',2,2),('10:20','Figure corrected after reviewer note','Ola','Research office',3,3),('11:05','Dataset code OCR mismatch found','Paz','Library desk',4,4)],
  sources=[('Preprint primary text','original paper',None),('Abstract copied from preprint','derivative',0),('Poster derived from abstract','derivative',1),('Corrected legend notice','correction',None),('OCR verification note','review',None)],
  claims=[('Two independent studies replicated the finding.','These publications may be one analysis repackaged.',[0,1,2],[]),('Rate fell in the corrected chart.','Original legend and corrected legend must be compared.',[3],[]),('Dataset A0G was used.','Identifier may be OCR artifact.',[4],[])],
  reveal='The number of publications is not the number of independent datasets. The poster and abstract share one preprint. A figure legend correction and OCR identifier transposition invalidate confident conclusions.'),
 dict(slug='night-market',title='Night Market Blue Bag',category='Public-interest reporting',accent='#F0A87C',risk='Ambiguous property report · fictional',
  setting='Fictional Night Market festival · evening',subject='Competing descriptions of a lost bag and travel route',
  synopsis='A lost-item report describes a blue canvas bag. Someone else reports a blue shopping bag in a different lane. A volunteer reposted the first report with the second location added, accidentally making the reports appear linked. Camera angles obscure logos and size.',
  opening='An apparently coherent chain from a volunteer chat may be an accidental composite of two different items. The team must avoid assigning the bag or associating individuals without corroboration.',
  witnesses=[('Quin','The bag I saw was cloth and shoulder height; I did not read a logo.'),('Rae','Mine looked plastic and small, but the lighting was terrible.'),('Sami','I copied the blue-bag report and added the lane name from another volunteer; that was my mistake.')],
  observations=[('18:35','Canvas bag by craft stalls','Quin','Craft lane',0,0),('18:41','Plastic bag near produce area','Rae','Produce lane',1,1),('18:45','Chat repost combines bag and lane details','Sami','Volunteer chat',2,2),('19:00','Photo does not show distinguishing marks','CCTV reviewer','Market office',3,3),('19:20','Lost-property register lists blue tote','Coordinator','Lost and found',4,4)],
  sources=[('Quin original note','interview',None),('Rae original note','interview',None),('Volunteer composite message','repost',0),('CCTV still','image',None),('Lost-property book','record',None)],
  claims=[('All reports describe the same bag.','Material and size diverge; link is unverified.',[0,1,2],[]),('The bag moved from craft to produce lane.','No continuous tracking, and repost blended details.',[0,1,2],[]),('The CCTV proves ownership.','Image has no identifying feature.',[3],[])],
  reveal='A volunteer combined two original notes, producing an apparent journey. The canvas/plastic difference is unresolved and cannot identify an owner.'),
 dict(slug='sandstone',title='Sandstone Field Notes',category='Conservation research',accent='#A6BC86',risk='Location stewardship · synthetic',
  setting='Fictional Sandstone Reserve · wildlife project',subject='Conflicting ranger observations and GPS offset',
  synopsis='A field survey claims repeated species sightings in protected terrain. Three map pins use a different coordinate datum from the survey sheet, and a newsletter reproduces the same ranger sketch. Publishing coordinates could endanger wildlife, so the public demo hides precise sites.',
  opening='The scientific question is whether the observations are independent and whether locations line up after geodetic conversion. No person-tracking or real species-location disclosure is enabled.',
  witnesses=[('Tumi','I marked the location on paper; the GPS was set to a different datum.'),('Ula','The newsletter image is my copy of the ranger sketch, not a new observation.'),('Vee','I saw prints near the western track, but I cannot identify the species from prints alone.')],
  observations=[('06:20','Ranger sighting near western ridge','Tumi','Coarse western sector',0,0),('07:01','Field sketch logged','Survey desk','Coarse western sector',1,1),('07:02','Newsletter republishes field sketch','Publisher','Regional archive',2,2),('07:30','GPS datum mismatch noticed','Analyst','Lab office',3,3),('08:05','Unidentified prints on track','Vee','Coarse track sector',4,4)],
  sources=[('Ranger original field note','primary field note',None),('Original ranger sketch','original image',None),('Newsletter copy of sketch','repost',1),('GPS configuration report','technical note',None),('Track observation note','interview',None)],
  claims=[('Three sightings independently confirm the species.','Copies and unidentified prints do not establish three independent sightings.',[0,1,2,4],[]),('Coordinates prove the animal crossed a restricted zone.','Datum offset makes geometry uncertain.',[0,3],[]),('Newsletter image is a second ranger sighting.','Newsletter copied the original sketch.',[1,2],[])],
  reveal='Shared visual source and coordinate datum mismatch explain apparent multiplication and map conflict. Public location precision is intentionally coarse.'),
 dict(slug='quiet-signal',title='The Quiet Signal',category='Investigative source review',accent='#C2B4FA',risk='Source protection · fictional',
  setting='Fictional Lakeside newsroom · anonymous documents',subject='Investigating a reported utility outage with source-protection rules',
  synopsis='An anonymous tip claims a water pump was shut down at 03:00. Public telemetry instead shows maintenance from 03:20, and a screenshot posted by a second account is the same image with the header removed. A third report contains a mistaken UTC conversion.',
  opening='A reporter must compare technical evidence without disclosing the anonymous source identity or publishing speculation about the utility staff.',
  witnesses=[('Anonymous tip A','I heard the pumps stop around three; I cannot say which pump.'),('Public monitor','The published dashboard logs maintenance at 03:20 local time.'),('Reporter','I copied 01:20Z into my notes as 01:20 local. I should have converted it.')],
  observations=[('03:00','Tip reports loss of pump sound','Anonymous source','General utility zone',0,0),('03:20','Public service shows maintenance','Telemetry','Service dashboard',1,1),('03:22','Anonymous screenshot repost with cropped header','Second account','Public forum',2,2),('01:20','Reporter UTC note entered as local time','Reporter','Newsroom',3,3),('04:00','Service restoration bulletin','Utility notice','Public bulletin',4,4)],
  sources=[('Protected anonymous note','confidential interview',None),('Public maintenance dashboard','official notice',None),('Crop of public dashboard','repost',1),('UTC transcription note','derived note',1),('Service status bulletin','official notice',None)],
  claims=[('Two tipsters independently prove a secret shutdown.','One post is a copy of public telemetry, not an independent tip.',[0,1,2],[]),('Maintenance occurred at 01:20 local.','01:20Z was recorded without conversion.',[1,3],[]),('Utility staff deliberately caused outage.','There is no evidence for intent.',[0,1,4],[])],
  reveal='The apparent anonymous corroboration is a crop of the public dashboard; reporter time-base error creates a second false inconsistency. Evidence supports maintenance but not intent.'),
 dict(slug='paper-crane',title='The Paper Crane Shelter Log',category='Humanitarian records',accent='#ECA6B0',risk='Sensitive pseudonyms · synthetic only',
  setting='Fictional Crescent shelter · storm relocation',subject='Shelter intake count and duplicate aliases',
  synopsis='A shelter intake sheet contains three similar-looking aliases. Two appear to reflect the same anonymized ticket copied into separate registers. Counts differ between reception and the overnight tally, but no specific resident identity should be inferred from handwriting.',
  opening='The team must reconcile forms without a public missing-person roster or re-identification of shelter guests. The correct output is a question about duplicate tickets, not a list of supposed identities.',
  witnesses=[('Intake volunteer','The blue paper ticket was copied to our morning sheet. I did not collect legal names.'),('Shift supervisor','The overnight count includes people returning after a brief departure.'),('Records reviewer','The two “C-17” entries share the same stamp impression; they could be duplicate records.')],
  observations=[('18:00','Intake register receives alias C-17','Intake volunteer','Shelter desk',0,0),('18:05','Morning form mirrors C-17 ticket','Records office','Records desk',1,1),('23:50','Overnight total recorded','Supervisor','Shelter desk',2,2),('00:10','Duplicate stamp impression flagged','Records reviewer','Records desk',3,3),('08:15','Second shift count differs by two','New shift','Shelter desk',4,4)],
  sources=[('Intake ticket original','restricted paper',None),('Copied intake register','derivative',0),('Night shift total','primary tally',None),('Stamp comparison note','review record',0),('Morning count','primary tally',None)],
  claims=[('Two C-17 forms represent two separate people.','Ticket duplication may explain both forms; identities withheld.',[0,1,3],[]),('The overnight count proves two people vanished.','Counts cannot establish individual identity or movement.',[2,4],[]),('All records independently confirm occupancy.','At least one record is a copy.',[0,1],[])],
  reveal='The duplicate ticket and return-count rules explain discrepancies. No identity-level conclusion is appropriate; preserve pseudonyms and restrict underlying paperwork.'),
]

def iso(day:str,clock:str,slug:str,index:int) -> str:
    # The timestamp represents simulated clock time. On cases involving time-zone
    # errors, observed_at is the uncorrected statement time and a flag warns.
    return f'2026-11-{10 + (sum(map(ord,slug)) % 13):02d}T{clock}:00Z'

def make(item):
    slug=item['slug']; prefix=''.join(part[0] for part in slug.split('-')).upper()
    cid=f'CASE-{prefix}'
    sources=[]; evidence=[]; obs=[]; persons=[]; places=[]; claims=[]; edges=[]; runs=[]
    def nid(kind,i):return f'{prefix}-{kind}-{i+1:02d}'
    for i,(label,quote) in enumerate(item['witnesses']):
        persons.append({'id':nid('PER',i),'label':label,'role':'source/witness','quote':quote})
    unique_places=[]
    for _,_,_,pl,_,_ in item['observations']:
        if pl not in unique_places:unique_places.append(pl)
    places=[{'id':nid('PLC',i),'label':p,'precision':'fictional approximate area'} for i,p in enumerate(unique_places)]
    for i,(name,kind,parent) in enumerate(item['sources']):
        sources.append({'id':nid('SRC',i),'label':name,'kind':kind,'locator':f'synthetic://{slug}/source/{i+1}', 'origin_id':nid('SRC',parent) if parent is not None else None,'recorded_at':iso('','08:00',slug,i)})
        if parent is not None:edges.append({'source':nid('SRC',i),'target':nid('SRC',parent),'type':'REPOSTED_FROM'})
        evidence.append({'id':nid('EVD',i),'label':name+' — attached excerpt','kind':kind,'excerpt':item['witnesses'][i%len(item['witnesses'])][1], 'source_id':nid('SRC',i),'sha256':__import__('hashlib').sha256((slug+'|'+name).encode()).hexdigest(),'synthetic':True})
        edges.append({'source':nid('EVD',i),'target':nid('SRC',i),'type':'RETRIEVED_FROM'})
    for i,(time,label,witness,place,source_index,evidence_index) in enumerate(item['observations']):
        person_id=next((p['id'] for p in persons if p['label']==witness),None)
        obs.append({'id':nid('OBS',i),'label':label,'description':label,'observed_at':iso('',time,slug,i),'reported_at':iso('',f'{(int(time[:2])+1)%24:02d}:{time[-2:]}',slug,i), 'time_basis':'witness-reported; may require correction','witness':witness,'review_status':'UNREVIEWED' if i in (1,2) else 'RECORDED', 'evidence_ids':[nid('EVD',evidence_index)],'place_id':next(p['id'] for p in places if p['label']==place)})
        edges += [{'source':cid,'target':nid('OBS',i),'type':'HAS_OBSERVATION'}, {'source':nid('OBS',i),'target':nid('EVD',evidence_index),'type':'SUPPORTED_BY'}, {'source':nid('OBS',i),'target':obs[-1]['place_id'],'type':'AT'}]
        if person_id:edges.append({'source':nid('OBS',i),'target':person_id,'type':'REPORTED_BY'})
    for i,(text,warning,observations,contradictions) in enumerate(item['claims']):
        claims.append({'id':nid('CLM',i),'label':text,'text':text,'warning':warning,'status':'UNREVIEWED','observation_ids':[nid('OBS',j) for j in observations]})
        edges.append({'source':cid,'target':nid('CLM',i),'type':'HAS_CLAIM'})
        for j in observations: edges.append({'source':nid('CLM',i),'target':nid('OBS',j),'type':'ABOUT'})
        for j in contradictions:
            if j<i: edges.append({'source':nid('CLM',i),'target':nid('CLM',j),'type':'CONTRADICTS'})
    runs.append({'id':nid('RUN',0),'label':'Fixture extraction · transparent synthetic demonstration','agent':'deterministic-intake-v1','status':'PROPOSED','model':'none','warning':'No model was called; this run records an initial fixture proposal.'})
    for i in range(min(3,len(evidence))):edges.append({'source':runs[0]['id'],'target':evidence[i]['id'],'type':'READ'})
    for c in claims:edges.append({'source':runs[0]['id'],'target':c['id'],'type':'PROPOSED'})
    return {'id':cid,'slug':slug,'title':item['title'],'category':item['category'],'accent':item['accent'],'risk':item['risk'], 'setting':item['setting'],'subject':item['subject'],'synopsis':item['synopsis'],'opening':item['opening'], 'synthetic':True, 'witness_statements':[{'name':x,'quote':y,'notes':'Statement is not independently verified'} for x,y in item['witnesses']], 'persons':persons,'places':places,'sources':sources,'evidence':evidence,'observations':obs,'claims':claims,'agent_runs':runs,'reviews':[], 'edges':edges, 'expected_reveal':item['reveal'], 'investigation_prompts':['Which observations are supported by independent original sources?','What apparent contradictions could result from copying, timestamps, or ambiguous descriptions?','Which claims lack support, and what would a reviewer need to verify?'],'case_status':'TRAINING / SYNTHETIC'}

if __name__=='__main__':
    for item in SCENARIOS:
        obj=make(item)
        (OUT/(item['slug']+'.json')).write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
    print('Generated',len(SCENARIOS),'synthetic cases')

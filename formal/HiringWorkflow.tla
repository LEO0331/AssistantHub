---- MODULE HiringWorkflow ----
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS Actors, Keys
VARIABLES status, version, history, stored, outcome
vars == <<status, version, history, stored, outcome>>
States == {"New", "Contacted", "Interview", "Hired", "Rejected"}
Targets == States \ {"New"}
Slots == Actors \X Keys
Allowed(from, to) ==
  \/ /\ from = "New" /\ to \in {"Contacted", "Rejected"}
  \/ /\ from = "Contacted" /\ to \in {"Interview", "Rejected"}
  \/ /\ from = "Interview" /\ to \in {"Hired", "Rejected"}
Empty == [target |-> "unused", prior |-> 0, result |-> 0]
Init ==
  /\ status = "New"
  /\ version = 1
  /\ history = <<>>
  /\ stored = [s \in Slots |-> Empty]
  /\ outcome = "idle"
Commit(s, target, expected) ==
  /\ stored[s] = Empty
  /\ expected = version
  /\ Allowed(status, target)
  /\ status' = target
  /\ version' = version + 1
  /\ history' = Append(history, [slot |-> s, from |-> status, to |-> target, prior |-> version])
  /\ stored' = [stored EXCEPT ![s] = [target |-> target, prior |-> expected, result |-> version + 1]]
  /\ outcome' = "committed"
Replay(s, target, expected) ==
  /\ stored[s] # Empty
  /\ stored[s].target = target
  /\ stored[s].prior = expected
  /\ outcome' = "replayed"
  /\ UNCHANGED <<status, version, history, stored>>
Reject(s, target, expected) ==
  /\ \/ /\ stored[s] = Empty
        /\ \/ expected # version
           \/ ~Allowed(status, target)
     \/ /\ stored[s] # Empty
        /\ \/ stored[s].target # target
           \/ stored[s].prior # expected
  /\ outcome' = "rejected"
  /\ UNCHANGED <<status, version, history, stored>>
Rollback ==
  /\ outcome' = "rolledback"
  /\ UNCHANGED <<status, version, history, stored>>
Next ==
  \/ \E s \in Slots, target \in Targets, expected \in 1..4:
       Commit(s, target, expected) \/ Replay(s, target, expected) \/ Reject(s, target, expected)
  \/ Rollback
Spec == Init /\ [][Next]_vars
TypeOK ==
  /\ status \in States
  /\ version \in 1..4
  /\ outcome \in {"idle", "committed", "replayed", "rejected", "rolledback"}
  /\ stored \in [Slots -> ({Empty} \cup [target: Targets, prior: 1..4, result: 2..4])]
VersionAudit == version = Len(history) + 1
LegalHistory ==
  /\ \A i \in 1..Len(history):
       /\ Allowed(history[i].from, history[i].to)
       /\ history[i].prior = i
       /\ IF i = 1 THEN history[i].from = "New" ELSE history[i].from = history[i-1].to
  /\ IF Len(history) = 0 THEN status = "New" ELSE status = history[Len(history)].to
AtMostOnce ==
  \A i, j \in 1..Len(history): history[i].slot = history[j].slot => i = j
ReplayConsistency ==
  /\ \A i \in 1..Len(history):
       stored[history[i].slot] = [target |-> history[i].to, prior |-> i, result |-> i+1]
  /\ \A s \in Slots: stored[s] # Empty => \E i \in 1..Len(history): history[i].slot = s
====

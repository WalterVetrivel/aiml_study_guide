/** The small inference engine from the unit notes, split into its steps */

export const classCode = `class KnowledgeBase:
    def __init__(self):
        self.facts = set()   # no duplicate facts
        self.rules = []

    def add_fact(self, fact):
        self.facts.add(fact)

    def add_rule(self, rule):
        self.rules.append(rule)

    def infer(self):
        new_inferences = set()
        for rule in self.rules:
            inferences = rule(self.facts)
            new_inferences.update(inferences)
        return new_inferences`;

export const rulesCode = `def rule_if_A_then_B(facts):
    if 'A' in facts:
        return {'B'}
    return set()

def rule_if_B_then_C(facts):
    if 'B' in facts:
        return {'C'}
    return set()`;

export const useCode = `kb = KnowledgeBase()

kb.add_fact('A')               # fact A is true
kb.add_rule(rule_if_A_then_B)
kb.add_rule(rule_if_B_then_C)

new_facts = kb.infer()
print("Inferred Facts:", new_facts)`;

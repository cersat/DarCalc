import re, sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
html=open(sys.argv[1] if len(sys.argv)>1 else 'calculator.html',encoding='utf8').read()
js=re.search(r'<script>([\s\S]*)</script>',html).group(1)
def cut(a,b):
    i=js.index(a); j=js.index(b) if b else len(js)
    return js[i:j]
part1=cut("\t// ===== TAB 1: GCD / LCM =====","\t// ===== Theme toggle")
units=cut("\t// ===== TAB 5: Unit converter","\t// ===== TAB: Пространство — geometry engine")
geo=cut("\t// ===== TAB: Пространство — geometry engine","\t// ===== TAB: Пространство — state, lists and canvas")
shim=open(os.path.join(HERE,'shim.js'),encoding='utf8').read()
api=open(os.path.join(HERE,'api.js'),encoding='utf8').read()
head="""/*!
 * DarCalc core — the calculator's engine without any page: exact BigInt fractions, an expression parser,
 * the equation / inequality / system solver (algebraic first, numeric fallback), number theory helpers
 * and the geometry engine of the "Пространство" tab.
 *
 * Generated from calculator.html by build.py — see README.md. Works in Node (CommonJS) and in a browser
 * (<script src>, global DarCalc).
 */
(function (root) {
'use strict';
"""
tail="""
	if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DarCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
"""
open(os.path.join(HERE,'calc-core.js'),'w',encoding='utf8').write(head+shim+"\n"+part1+"\n"+units+"\n"+geo+api+tail)
print(len(part1.splitlines()),len(geo.splitlines()))

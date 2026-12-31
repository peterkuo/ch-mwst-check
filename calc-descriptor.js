'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-mwst-check",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "CH-Federal",
    "taxYear": 2026,
    "effectiveFrom": "2024-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "ESTV (Eidgenössische Steuerverwaltung)",
    "officialUrl": "https://www.estv.admin.ch/estv/de/home/mehrwertsteuer/mwst-steuersaetze.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Zurich",
    "sources": [
      "ESTV: Mehrwertsteuersätze ab 1. Januar 2024 (8.1% Normalsatz, 2.6% Reduziert, 3.8% Beherbergung)",
      "ESTV / Art. 10 Abs. 2 MWSTG: Umsatzgrenze CHF 100,000 (CHF 250,000 gemeinnützige Vereine)"
    ],
    "exclusions": [
      "Excludes Saldosteuersatz / Pauschalsteuersatz (net tax debt rate method) and cross-border special exemptions"
    ],
    "assumptions": [
      "Amounts in CHF with Rappen (0.01 CHF) HALF_UP rounding; Gross-to-Net sets VAT = Gross - Net so Net + VAT === Gross exactly"
    ]
  },
  "ruleSets": [
    {
      "id": "ch-mwst-2024-2026",
      "from": "2024-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "grossToNet",
        "netToGross"
      ],
      "default": "grossToNet",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rate",
      "type": "enum",
      "options": [
        "8.1",
        "2.6",
        "3.8"
      ],
      "default": "8.1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "amount",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "108.10",
      "privacy": "private",
      "required": true
    },
    {
      "id": "turnover",
      "type": "integer",
      "min": "0",
      "max": "10000000",
      "default": "72000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "entityType",
      "type": "enum",
      "options": [
        "standard",
        "nonprofit"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-108-10",
      "kind": "synthetic",
      "values": {
        "mode": "grossToNet",
        "rate": "8.1",
        "amount": "108.10",
        "turnover": "72000",
        "entityType": "standard"
      }
    },
    {
      "id": "net-1000-standard",
      "kind": "synthetic",
      "values": {
        "mode": "netToGross",
        "rate": "8.1",
        "amount": "1000.00",
        "turnover": "100000",
        "entityType": "standard"
      }
    },
    {
      "id": "lodging-519-gross",
      "kind": "synthetic",
      "values": {
        "mode": "grossToNet",
        "rate": "3.8",
        "amount": "519.00",
        "turnover": "85000",
        "entityType": "standard"
      }
    }
  ],
  "params": {
    "ch2026": {
      "rates": {
        "8.1": {
          "permille": "81",
          "grossDiv": "1081"
        },
        "2.6": {
          "permille": "26",
          "grossDiv": "1026"
        },
        "3.8": {
          "permille": "38",
          "grossDiv": "1038"
        }
      },
      "thresholds": {
        "standard": {
          "limit": "100000",
          "approaching": "80000"
        },
        "nonprofit": {
          "limit": "250000",
          "approaching": "200000"
        }
      },
      "maxAmountMinor": "10000000000",
      "maxTurnoverChf": "10000000"
    }
  },
  "nodes": [
    {
      "id": "checkedAmountMinor",
      "op": "round.clamp",
      "args": [
        "$in.amount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAmountMinor"
    },
    {
      "id": "checkedTurnover",
      "op": "round.clamp",
      "args": [
        "$in.turnover"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTurnoverChf"
    },
    {
      "id": "isGrossToNet",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "grossToNet"
        }
      ]
    },
    {
      "id": "ratePermille",
      "op": "lookup.exact",
      "args": [
        "$p.rates",
        "$in.rate"
      ],
      "field": "permille"
    },
    {
      "id": "rateGrossDiv",
      "op": "lookup.exact",
      "args": [
        "$p.rates",
        "$in.rate"
      ],
      "field": "grossDiv"
    },
    {
      "id": "netFromGross",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmountMinor",
        {
          "int": "1000"
        },
        "$n.rateGrossDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatFromGross",
      "op": "math.sub",
      "args": [
        "$n.checkedAmountMinor",
        "$n.netFromGross"
      ]
    },
    {
      "id": "vatFromNet",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmountMinor",
        "$n.ratePermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossFromNet",
      "op": "math.add",
      "args": [
        "$n.checkedAmountMinor",
        "$n.vatFromNet"
      ]
    },
    {
      "id": "netMinor",
      "op": "logic.if",
      "args": [
        "$n.isGrossToNet",
        "$n.netFromGross",
        "$n.checkedAmountMinor"
      ]
    },
    {
      "id": "vatMinor",
      "op": "logic.if",
      "args": [
        "$n.isGrossToNet",
        "$n.vatFromGross",
        "$n.vatFromNet"
      ]
    },
    {
      "id": "grossMinor",
      "op": "logic.if",
      "args": [
        "$n.isGrossToNet",
        "$n.checkedAmountMinor",
        "$n.grossFromNet"
      ]
    },
    {
      "id": "primaryOutputMinor",
      "op": "logic.if",
      "args": [
        "$n.isGrossToNet",
        "$n.netMinor",
        "$n.grossMinor"
      ]
    },
    {
      "id": "isGrossPositive",
      "op": "logic.gt",
      "args": [
        "$n.grossMinor",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeGrossDenom",
      "op": "logic.if",
      "args": [
        "$n.isGrossPositive",
        "$n.grossMinor",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "vatSharePctRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatMinor",
        {
          "int": "1000"
        },
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatSharePctTenths",
      "op": "logic.if",
      "args": [
        "$n.isGrossPositive",
        "$n.vatSharePctRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "netSharePctNonZero",
      "op": "math.sub",
      "args": [
        {
          "int": "1000"
        },
        "$n.vatSharePctTenths"
      ]
    },
    {
      "id": "netSharePctTenths",
      "op": "logic.if",
      "args": [
        "$n.isGrossPositive",
        "$n.netSharePctNonZero",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "threshold",
      "op": "lookup.exact",
      "args": [
        "$p.thresholds",
        "$in.entityType"
      ],
      "field": "limit"
    },
    {
      "id": "approachingAt",
      "op": "lookup.exact",
      "args": [
        "$p.thresholds",
        "$in.entityType"
      ],
      "field": "approaching"
    },
    {
      "id": "isMandatory",
      "op": "logic.gte",
      "args": [
        "$n.checkedTurnover",
        "$n.threshold"
      ]
    },
    {
      "id": "isApproachingRaw",
      "op": "logic.gte",
      "args": [
        "$n.checkedTurnover",
        "$n.approachingAt"
      ]
    },
    {
      "id": "thresholdStatusInner",
      "op": "logic.if",
      "args": [
        "$n.isApproachingRaw",
        {
          "literal": "approaching"
        },
        {
          "literal": "exempt"
        }
      ]
    },
    {
      "id": "thresholdStatus",
      "op": "logic.if",
      "args": [
        "$n.isMandatory",
        {
          "literal": "mandatory"
        },
        "$n.thresholdStatusInner"
      ]
    },
    {
      "id": "remainingRaw",
      "op": "math.sub",
      "args": [
        "$n.threshold",
        "$n.checkedTurnover"
      ]
    },
    {
      "id": "remaining",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.remainingRaw"
      ]
    },
    {
      "id": "overByRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedTurnover",
        "$n.threshold"
      ]
    },
    {
      "id": "overBy",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.overByRaw"
      ]
    },
    {
      "id": "thresholdPctTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedTurnover",
        {
          "int": "1000"
        },
        "$n.threshold"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "netMinor",
      "ref": "$n.netMinor",
      "type": "money"
    },
    {
      "id": "vatMinor",
      "ref": "$n.vatMinor",
      "type": "money"
    },
    {
      "id": "grossMinor",
      "ref": "$n.grossMinor",
      "type": "money"
    },
    {
      "id": "primaryOutputMinor",
      "ref": "$n.primaryOutputMinor",
      "type": "money"
    },
    {
      "id": "vatSharePctTenths",
      "ref": "$n.vatSharePctTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "netSharePctTenths",
      "ref": "$n.netSharePctTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "turnover",
      "ref": "$n.checkedTurnover",
      "type": "integer",
      "unit": "CHF"
    },
    {
      "id": "threshold",
      "ref": "$n.threshold",
      "type": "integer",
      "unit": "CHF"
    },
    {
      "id": "remaining",
      "ref": "$n.remaining",
      "type": "integer",
      "unit": "CHF"
    },
    {
      "id": "overBy",
      "ref": "$n.overBy",
      "type": "integer",
      "unit": "CHF"
    },
    {
      "id": "thresholdPctTenths",
      "ref": "$n.thresholdPctTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "isMandatory",
      "ref": "$n.isMandatory",
      "type": "boolean"
    },
    {
      "id": "thresholdStatus",
      "ref": "$n.thresholdStatus",
      "type": "text"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "primaryOutputMinor",
          "vatMinor"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "chart"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "CH-MWST-SPEC-1-ADD-81-1000",
      "CH-MWST-SPEC-2-EXTRACT-81-1081",
      "CH-MWST-SPEC-3-ADD-26-1000",
      "CH-MWST-SPEC-4-ADD-38-500",
      "CH-MWST-SPEC-5A-TURNOVER-100K",
      "CH-MWST-SPEC-5B-TURNOVER-99999",
      "CH-MWST-EXTRACT-81-100-RECON",
      "CH-MWST-NONPROFIT-250K"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

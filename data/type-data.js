window.dragonscaleData = window.dragonscaleData || {};
window.dragonscaleData.typeIndex = {
  "generatedAtUtc": "2026-12-15T00:00:00Z",
  "sourceFiles": [
    "canonical-mainline-snapshot"
  ],
  "typeCount": 19,
  "typesByTypeId": {
    "NORMAL": 0,
    "FIRE": 1,
    "FIGHTING": 2,
    "WATER": 3,
    "FLYING": 4,
    "GRASS": 5,
    "POISON": 6,
    "ELECTRIC": 7,
    "GROUND": 8,
    "PSYCHIC": 9,
    "ROCK": 10,
    "ICE": 11,
    "BUG": 12,
    "DRAGON": 13,
    "GHOST": 14,
    "DARK": 15,
    "STEEL": 16,
    "FAIRY": 17,
    "STELLAR": 18
  },
  "types": [
    {
      "typeId": "NORMAL",
      "name": "Normal",
      "fields": {
        "Name": "Normal",
        "IconPosition": "0",
        "Weaknesses": "FIGHTING",
        "Resistances": "",
        "Immunities": "GHOST"
      },
      "iconPosition": 0,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIGHTING"
      ],
      "resistances": [],
      "immunities": [
        "GHOST"
      ],
      "index": 0
    },
    {
      "typeId": "FIRE",
      "name": "Fire",
      "fields": {
        "Name": "Fire",
        "IconPosition": "10",
        "Weaknesses": "WATER,GROUND,ROCK",
        "Resistances": "FIRE,GRASS,ICE,BUG,STEEL,FAIRY",
        "Immunities": ""
      },
      "iconPosition": 10,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "WATER",
        "GROUND",
        "ROCK"
      ],
      "resistances": [
        "FIRE",
        "GRASS",
        "ICE",
        "BUG",
        "STEEL",
        "FAIRY"
      ],
      "immunities": [],
      "index": 1
    },
    {
      "typeId": "FIGHTING",
      "name": "Fighting",
      "fields": {
        "Name": "Fighting",
        "IconPosition": "1",
        "Weaknesses": "FLYING,PSYCHIC,FAIRY",
        "Resistances": "ROCK,BUG,DARK",
        "Immunities": ""
      },
      "iconPosition": 1,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FLYING",
        "PSYCHIC",
        "FAIRY"
      ],
      "resistances": [
        "ROCK",
        "BUG",
        "DARK"
      ],
      "immunities": [],
      "index": 2
    },
    {
      "typeId": "WATER",
      "name": "Water",
      "fields": {
        "Name": "Water",
        "IconPosition": "11",
        "Weaknesses": "GRASS,ELECTRIC",
        "Resistances": "FIRE,WATER,ICE,STEEL",
        "Immunities": ""
      },
      "iconPosition": 11,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "GRASS",
        "ELECTRIC"
      ],
      "resistances": [
        "FIRE",
        "WATER",
        "ICE",
        "STEEL"
      ],
      "immunities": [],
      "index": 3
    },
    {
      "typeId": "FLYING",
      "name": "Flying",
      "fields": {
        "Name": "Flying",
        "IconPosition": "2",
        "Weaknesses": "ELECTRIC,ROCK,ICE",
        "Resistances": "FIGHTING,GRASS,BUG",
        "Immunities": "GROUND"
      },
      "iconPosition": 2,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "ELECTRIC",
        "ROCK",
        "ICE"
      ],
      "resistances": [
        "FIGHTING",
        "GRASS",
        "BUG"
      ],
      "immunities": [
        "GROUND"
      ],
      "index": 4
    },
    {
      "typeId": "GRASS",
      "name": "Grass",
      "fields": {
        "Name": "Grass",
        "IconPosition": "12",
        "Weaknesses": "FIRE,FLYING,POISON,ICE,BUG",
        "Resistances": "WATER,GRASS,ELECTRIC,GROUND",
        "Immunities": ""
      },
      "iconPosition": 12,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIRE",
        "FLYING",
        "POISON",
        "ICE",
        "BUG"
      ],
      "resistances": [
        "WATER",
        "GRASS",
        "ELECTRIC",
        "GROUND"
      ],
      "immunities": [],
      "index": 5
    },
    {
      "typeId": "POISON",
      "name": "Poison",
      "fields": {
        "Name": "Poison",
        "IconPosition": "3",
        "Weaknesses": "GROUND,PSYCHIC",
        "Resistances": "FIGHTING,GRASS,POISON,BUG,FAIRY",
        "Immunities": ""
      },
      "iconPosition": 3,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "GROUND",
        "PSYCHIC"
      ],
      "resistances": [
        "FIGHTING",
        "GRASS",
        "POISON",
        "BUG",
        "FAIRY"
      ],
      "immunities": [],
      "index": 6
    },
    {
      "typeId": "ELECTRIC",
      "name": "Electric",
      "fields": {
        "Name": "Electric",
        "IconPosition": "13",
        "Weaknesses": "GROUND",
        "Resistances": "FLYING,ELECTRIC,STEEL",
        "Immunities": ""
      },
      "iconPosition": 13,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "GROUND"
      ],
      "resistances": [
        "FLYING",
        "ELECTRIC",
        "STEEL"
      ],
      "immunities": [],
      "index": 7
    },
    {
      "typeId": "GROUND",
      "name": "Ground",
      "fields": {
        "Name": "Ground",
        "IconPosition": "4",
        "Weaknesses": "WATER,GRASS,ICE",
        "Resistances": "POISON,ROCK",
        "Immunities": "ELECTRIC"
      },
      "iconPosition": 4,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "WATER",
        "GRASS",
        "ICE"
      ],
      "resistances": [
        "POISON",
        "ROCK"
      ],
      "immunities": [
        "ELECTRIC"
      ],
      "index": 8
    },
    {
      "typeId": "PSYCHIC",
      "name": "Psychic",
      "fields": {
        "Name": "Psychic",
        "IconPosition": "14",
        "Weaknesses": "BUG,GHOST,DARK",
        "Resistances": "FIGHTING,PSYCHIC",
        "Immunities": ""
      },
      "iconPosition": 14,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "BUG",
        "GHOST",
        "DARK"
      ],
      "resistances": [
        "FIGHTING",
        "PSYCHIC"
      ],
      "immunities": [],
      "index": 9
    },
    {
      "typeId": "ROCK",
      "name": "Rock",
      "fields": {
        "Name": "Rock",
        "IconPosition": "5",
        "Weaknesses": "FIGHTING,WATER,GRASS,GROUND,STEEL",
        "Resistances": "NORMAL,FIRE,FLYING,POISON",
        "Immunities": ""
      },
      "iconPosition": 5,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIGHTING",
        "WATER",
        "GRASS",
        "GROUND",
        "STEEL"
      ],
      "resistances": [
        "NORMAL",
        "FIRE",
        "FLYING",
        "POISON"
      ],
      "immunities": [],
      "index": 10
    },
    {
      "typeId": "ICE",
      "name": "Ice",
      "fields": {
        "Name": "Ice",
        "IconPosition": "15",
        "Weaknesses": "FIRE,FIGHTING,ROCK,STEEL",
        "Resistances": "ICE",
        "Immunities": ""
      },
      "iconPosition": 15,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIRE",
        "FIGHTING",
        "ROCK",
        "STEEL"
      ],
      "resistances": [
        "ICE"
      ],
      "immunities": [],
      "index": 11
    },
    {
      "typeId": "BUG",
      "name": "Bug",
      "fields": {
        "Name": "Bug",
        "IconPosition": "6",
        "Weaknesses": "FIRE,FLYING,ROCK",
        "Resistances": "FIGHTING,GRASS,GROUND",
        "Immunities": ""
      },
      "iconPosition": 6,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIRE",
        "FLYING",
        "ROCK"
      ],
      "resistances": [
        "FIGHTING",
        "GRASS",
        "GROUND"
      ],
      "immunities": [],
      "index": 12
    },
    {
      "typeId": "DRAGON",
      "name": "Dragon",
      "fields": {
        "Name": "Dragon",
        "IconPosition": "16",
        "Weaknesses": "ICE,DRAGON,FAIRY",
        "Resistances": "FIRE,WATER,GRASS,ELECTRIC",
        "Immunities": ""
      },
      "iconPosition": 16,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "ICE",
        "DRAGON",
        "FAIRY"
      ],
      "resistances": [
        "FIRE",
        "WATER",
        "GRASS",
        "ELECTRIC"
      ],
      "immunities": [],
      "index": 13
    },
    {
      "typeId": "GHOST",
      "name": "Ghost",
      "fields": {
        "Name": "Ghost",
        "IconPosition": "7",
        "Weaknesses": "GHOST,DARK",
        "Resistances": "POISON,BUG",
        "Immunities": "NORMAL,FIGHTING"
      },
      "iconPosition": 7,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "GHOST",
        "DARK"
      ],
      "resistances": [
        "POISON",
        "BUG"
      ],
      "immunities": [
        "NORMAL",
        "FIGHTING"
      ],
      "index": 14
    },
    {
      "typeId": "DARK",
      "name": "Dark",
      "fields": {
        "Name": "Dark",
        "IconPosition": "17",
        "Weaknesses": "FIGHTING,BUG,FAIRY",
        "Resistances": "GHOST,DARK",
        "Immunities": "PSYCHIC"
      },
      "iconPosition": 17,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIGHTING",
        "BUG",
        "FAIRY"
      ],
      "resistances": [
        "GHOST",
        "DARK"
      ],
      "immunities": [
        "PSYCHIC"
      ],
      "index": 15
    },
    {
      "typeId": "STEEL",
      "name": "Steel",
      "fields": {
        "Name": "Steel",
        "IconPosition": "8",
        "Weaknesses": "FIRE,FIGHTING,GROUND",
        "Resistances": "NORMAL,FLYING,GRASS,PSYCHIC,ROCK,ICE,BUG,DRAGON,STEEL,FAIRY",
        "Immunities": "POISON"
      },
      "iconPosition": 8,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "FIRE",
        "FIGHTING",
        "GROUND"
      ],
      "resistances": [
        "NORMAL",
        "FLYING",
        "GRASS",
        "PSYCHIC",
        "ROCK",
        "ICE",
        "BUG",
        "DRAGON",
        "STEEL",
        "FAIRY"
      ],
      "immunities": [
        "POISON"
      ],
      "index": 16
    },
    {
      "typeId": "FAIRY",
      "name": "Fairy",
      "fields": {
        "Name": "Fairy",
        "IconPosition": "18",
        "Weaknesses": "POISON,STEEL",
        "Resistances": "FIGHTING,BUG,DARK",
        "Immunities": "DRAGON"
      },
      "iconPosition": 18,
      "isPseudoType": false,
      "isSpecialType": false,
      "sourceFiles": [
        "mainline/type-chart"
      ],
      "weaknesses": [
        "POISON",
        "STEEL"
      ],
      "resistances": [
        "FIGHTING",
        "BUG",
        "DARK"
      ],
      "immunities": [
        "DRAGON"
      ],
      "index": 17
    },
    {
      "typeId": "STELLAR",
      "name": "Stellar",
      "fields": {
        "Name": "Stellar",
        "IconPosition": "19"
      },
      "iconPosition": 19,
      "isPseudoType": false,
      "isSpecialType": true,
      "sourceFiles": [
        "mainline/stellar"
      ],
      "weaknesses": [],
      "resistances": [],
      "immunities": [],
      "index": 18
    }
  ]
};

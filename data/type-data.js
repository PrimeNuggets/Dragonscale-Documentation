window.dragonscaleData = window.dragonscaleData || {};
window.dragonscaleData.typeIndex = {
  "generatedAtUtc": "2026-12-15T18:46:04Z",
  "sourceFiles": [
    "C:/Users/xshad/OneDrive/Desktop/Pokemon-Dragonscale/PBS/types.txt",
    "C:/Users/xshad/OneDrive/Desktop/Pokemon-Dragonscale/PBS/types_stellar.txt",
    "C:/Users/xshad/OneDrive/Desktop/Pokemon-Dragonscale/PBS/types_dragonscale.txt"
  ],
  "typeCount": 26,
  "typesByTypeId": {
    "NORMAL": 0,
    "FIGHTING": 1,
    "FLYING": 2,
    "POISON": 3,
    "GROUND": 4,
    "ROCK": 5,
    "BUG": 6,
    "GHOST": 7,
    "STEEL": 8,
    "QMARKS": 9,
    "FIRE": 10,
    "WATER": 11,
    "GRASS": 12,
    "ELECTRIC": 13,
    "PSYCHIC": 14,
    "ICE": 15,
    "DRAGON": 16,
    "DARK": 17,
    "FAIRY": 18,
    "STELLAR": 19,
    "SHADOW": 20,
    "LIGHT": 21,
    "CRYSTAL": 22,
    "SOUND": 23,
    "TIME": 24,
    "SPACE": 25
  },
  "types": [
    {
      "index": 0,
      "typeId": "NORMAL",
      "name": "Normal",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Normal",
        "IconPosition": "0",
        "Weaknesses": "FIGHTING",
        "Immunities": "GHOST"
      },
      "iconPosition": 0,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "GHOST"
      ],
      "resistances": [],
      "weaknesses": [
        "FIGHTING"
      ]
    },
    {
      "index": 1,
      "typeId": "FIGHTING",
      "name": "Fighting",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Fighting",
        "IconPosition": "1",
        "Weaknesses": "FLYING,PSYCHIC,FAIRY,SPACE,TIME",
        "Resistances": "ROCK,BUG,DARK,CRYSTAL"
      },
      "iconPosition": 1,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [
        "ROCK",
        "BUG",
        "DARK",
        "CRYSTAL"
      ],
      "weaknesses": [
        "FLYING",
        "PSYCHIC",
        "FAIRY",
        "SPACE",
        "TIME"
      ]
    },
    {
      "index": 2,
      "typeId": "FLYING",
      "name": "Flying",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Flying",
        "IconPosition": "2",
        "Weaknesses": "ROCK,ELECTRIC,ICE,SPACE,TIME,SOUND",
        "Resistances": "FIGHTING,BUG,GRASS",
        "Immunities": "GROUND"
      },
      "iconPosition": 2,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "GROUND"
      ],
      "resistances": [
        "FIGHTING",
        "BUG",
        "GRASS"
      ],
      "weaknesses": [
        "ROCK",
        "ELECTRIC",
        "ICE",
        "SPACE",
        "TIME",
        "SOUND"
      ]
    },
    {
      "index": 3,
      "typeId": "POISON",
      "name": "Poison",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Poison",
        "IconPosition": "3",
        "Weaknesses": "GROUND,PSYCHIC",
        "Resistances": "FIGHTING,POISON,BUG,GRASS,FAIRY"
      },
      "iconPosition": 3,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [
        "FIGHTING",
        "POISON",
        "BUG",
        "GRASS",
        "FAIRY"
      ],
      "weaknesses": [
        "GROUND",
        "PSYCHIC"
      ]
    },
    {
      "index": 4,
      "typeId": "GROUND",
      "name": "Ground",
      "sourceFiles": [
        "types.txt"
      ],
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
      "immunities": [
        "ELECTRIC"
      ],
      "resistances": [
        "POISON",
        "ROCK"
      ],
      "weaknesses": [
        "WATER",
        "GRASS",
        "ICE"
      ]
    },
    {
      "index": 5,
      "typeId": "ROCK",
      "name": "Rock",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Rock",
        "IconPosition": "5",
        "Weaknesses": "FIGHTING,GROUND,STEEL,WATER,GRASS,CRYSTAL,SPACE",
        "Resistances": "NORMAL,FLYING,POISON,FIRE,SOUND"
      },
      "iconPosition": 5,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [
        "NORMAL",
        "FLYING",
        "POISON",
        "FIRE",
        "SOUND"
      ],
      "weaknesses": [
        "FIGHTING",
        "GROUND",
        "STEEL",
        "WATER",
        "GRASS",
        "CRYSTAL",
        "SPACE"
      ]
    },
    {
      "index": 6,
      "typeId": "BUG",
      "name": "Bug",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Bug",
        "IconPosition": "6",
        "Weaknesses": "FLYING,ROCK,FIRE,CRYSTAL,TIME",
        "Resistances": "FIGHTING,GROUND,GRASS",
        "Immunities": "SOUND"
      },
      "iconPosition": 6,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "SOUND"
      ],
      "resistances": [
        "FIGHTING",
        "GROUND",
        "GRASS"
      ],
      "weaknesses": [
        "FLYING",
        "ROCK",
        "FIRE",
        "CRYSTAL",
        "TIME"
      ]
    },
    {
      "index": 7,
      "typeId": "GHOST",
      "name": "Ghost",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Ghost",
        "IconPosition": "7",
        "Weaknesses": "GHOST,DARK,LIGHT,SOUND",
        "Resistances": "POISON,BUG",
        "Immunities": "NORMAL,FIGHTING,TIME"
      },
      "iconPosition": 7,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "NORMAL",
        "FIGHTING",
        "TIME"
      ],
      "resistances": [
        "POISON",
        "BUG"
      ],
      "weaknesses": [
        "GHOST",
        "DARK",
        "LIGHT",
        "SOUND"
      ]
    },
    {
      "index": 8,
      "typeId": "STEEL",
      "name": "Steel",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Steel",
        "IconPosition": "8",
        "Weaknesses": "FIGHTING,GROUND,FIRE,SOUND",
        "Resistances": "NORMAL,FLYING,ROCK,BUG,STEEL,GRASS,PSYCHIC,ICE,DRAGON,FAIRY,CRYSTAL,LIGHT,TIME",
        "Immunities": "POISON"
      },
      "iconPosition": 8,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "POISON"
      ],
      "resistances": [
        "NORMAL",
        "FLYING",
        "ROCK",
        "BUG",
        "STEEL",
        "GRASS",
        "PSYCHIC",
        "ICE",
        "DRAGON",
        "FAIRY",
        "CRYSTAL",
        "LIGHT",
        "TIME"
      ],
      "weaknesses": [
        "FIGHTING",
        "GROUND",
        "FIRE",
        "SOUND"
      ]
    },
    {
      "index": 9,
      "typeId": "QMARKS",
      "name": "???",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "???",
        "IconPosition": "9",
        "IsPseudoType": "true"
      },
      "iconPosition": 9,
      "isPseudoType": true,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [],
      "weaknesses": []
    },
    {
      "index": 10,
      "typeId": "FIRE",
      "name": "Fire",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Fire",
        "IconPosition": "10",
        "IsSpecialType": "true",
        "Weaknesses": "GROUND,ROCK,WATER",
        "Resistances": "BUG,STEEL,FIRE,GRASS,ICE,FAIRY,LIGHT"
      },
      "iconPosition": 10,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "BUG",
        "STEEL",
        "FIRE",
        "GRASS",
        "ICE",
        "FAIRY",
        "LIGHT"
      ],
      "weaknesses": [
        "GROUND",
        "ROCK",
        "WATER"
      ]
    },
    {
      "index": 11,
      "typeId": "WATER",
      "name": "Water",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Water",
        "IconPosition": "11",
        "IsSpecialType": "true",
        "Weaknesses": "GRASS,ELECTRIC",
        "Resistances": "STEEL,FIRE,WATER,ICE,SOUND,SPACE"
      },
      "iconPosition": 11,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "STEEL",
        "FIRE",
        "WATER",
        "ICE",
        "SOUND",
        "SPACE"
      ],
      "weaknesses": [
        "GRASS",
        "ELECTRIC"
      ]
    },
    {
      "index": 12,
      "typeId": "GRASS",
      "name": "Grass",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Grass",
        "IconPosition": "12",
        "IsSpecialType": "true",
        "Weaknesses": "FLYING,POISON,BUG,FIRE,ICE",
        "Resistances": "GROUND,WATER,GRASS,ELECTRIC,LIGHT"
      },
      "iconPosition": 12,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "GROUND",
        "WATER",
        "GRASS",
        "ELECTRIC",
        "LIGHT"
      ],
      "weaknesses": [
        "FLYING",
        "POISON",
        "BUG",
        "FIRE",
        "ICE"
      ]
    },
    {
      "index": 13,
      "typeId": "ELECTRIC",
      "name": "Electric",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Electric",
        "IconPosition": "13",
        "IsSpecialType": "true",
        "Weaknesses": "GROUND",
        "Resistances": "FLYING,STEEL,ELECTRIC,SOUND"
      },
      "iconPosition": 13,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "FLYING",
        "STEEL",
        "ELECTRIC",
        "SOUND"
      ],
      "weaknesses": [
        "GROUND"
      ]
    },
    {
      "index": 14,
      "typeId": "PSYCHIC",
      "name": "Psychic",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Psychic",
        "IconPosition": "14",
        "IsSpecialType": "true",
        "Weaknesses": "BUG,GHOST,DARK,SHADOW,TIME",
        "Resistances": "FIGHTING,PSYCHIC"
      },
      "iconPosition": 14,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "FIGHTING",
        "PSYCHIC"
      ],
      "weaknesses": [
        "BUG",
        "GHOST",
        "DARK",
        "SHADOW",
        "TIME"
      ]
    },
    {
      "index": 15,
      "typeId": "ICE",
      "name": "Ice",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Ice",
        "IconPosition": "15",
        "IsSpecialType": "true",
        "Weaknesses": "FIGHTING,ROCK,STEEL,FIRE,CRYSTAL,SPACE",
        "Resistances": "ICE"
      },
      "iconPosition": 15,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "ICE"
      ],
      "weaknesses": [
        "FIGHTING",
        "ROCK",
        "STEEL",
        "FIRE",
        "CRYSTAL",
        "SPACE"
      ]
    },
    {
      "index": 16,
      "typeId": "DRAGON",
      "name": "Dragon",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Dragon",
        "IconPosition": "16",
        "IsSpecialType": "true",
        "Weaknesses": "ICE,DRAGON,FAIRY,SOUND",
        "Resistances": "FIRE,WATER,GRASS,ELECTRIC,TIME"
      },
      "iconPosition": 16,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [],
      "resistances": [
        "FIRE",
        "WATER",
        "GRASS",
        "ELECTRIC",
        "TIME"
      ],
      "weaknesses": [
        "ICE",
        "DRAGON",
        "FAIRY",
        "SOUND"
      ]
    },
    {
      "index": 17,
      "typeId": "DARK",
      "name": "Dark",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Dark",
        "IconPosition": "17",
        "IsSpecialType": "true",
        "Weaknesses": "FIGHTING,BUG,FAIRY,LIGHT,SOUND",
        "Resistances": "GHOST,DARK",
        "Immunities": "PSYCHIC"
      },
      "iconPosition": 17,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [
        "PSYCHIC"
      ],
      "resistances": [
        "GHOST",
        "DARK"
      ],
      "weaknesses": [
        "FIGHTING",
        "BUG",
        "FAIRY",
        "LIGHT",
        "SOUND"
      ]
    },
    {
      "index": 18,
      "typeId": "FAIRY",
      "name": "Fairy",
      "sourceFiles": [
        "types.txt"
      ],
      "fields": {
        "Name": "Fairy",
        "IconPosition": "18",
        "IsSpecialType": "true",
        "Weaknesses": "POISON,STEEL",
        "Resistances": "FIGHTING,BUG,DARK,LIGHT,TIME",
        "Immunities": "DRAGON"
      },
      "iconPosition": 18,
      "isPseudoType": false,
      "isSpecialType": true,
      "immunities": [
        "DRAGON"
      ],
      "resistances": [
        "FIGHTING",
        "BUG",
        "DARK",
        "LIGHT",
        "TIME"
      ],
      "weaknesses": [
        "POISON",
        "STEEL"
      ]
    },
    {
      "index": 19,
      "typeId": "STELLAR",
      "name": "Stellar",
      "sourceFiles": [
        "types_stellar.txt"
      ],
      "fields": {
        "Name": "Stellar",
        "IconPosition": "19"
      },
      "iconPosition": 19,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [],
      "weaknesses": []
    },
    {
      "index": 20,
      "typeId": "SHADOW",
      "name": "Shadow",
      "sourceFiles": [
        "types_dragonscale.txt"
      ],
      "fields": {
        "Name": "Shadow",
        "IconPosition": "20",
        "Weaknesses": "FAIRY,LIGHT",
        "Resistances": "POISON,DARK,SHADOW",
        "Immunities": "NORMAL,FIGHTING,PSYCHIC"
      },
      "iconPosition": 20,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "NORMAL",
        "FIGHTING",
        "PSYCHIC"
      ],
      "resistances": [
        "POISON",
        "DARK",
        "SHADOW"
      ],
      "weaknesses": [
        "FAIRY",
        "LIGHT"
      ]
    },
    {
      "index": 21,
      "typeId": "LIGHT",
      "name": "Light",
      "sourceFiles": [
        "types_dragonscale.txt"
      ],
      "fields": {
        "Name": "Light",
        "IconPosition": "21",
        "Weaknesses": "DARK,SHADOW",
        "Resistances": "ELECTRIC,FIRE,LIGHT,FAIRY,TIME",
        "Immunities": "GHOST"
      },
      "iconPosition": 21,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "GHOST"
      ],
      "resistances": [
        "ELECTRIC",
        "FIRE",
        "LIGHT",
        "FAIRY",
        "TIME"
      ],
      "weaknesses": [
        "DARK",
        "SHADOW"
      ]
    },
    {
      "index": 22,
      "typeId": "CRYSTAL",
      "name": "Crystal",
      "sourceFiles": [
        "types_dragonscale.txt"
      ],
      "fields": {
        "Name": "Crystal",
        "IconPosition": "22",
        "Weaknesses": "FIRE,FIGHTING,STEEL",
        "Resistances": "WATER,ICE,FLYING",
        "Immunities": "LIGHT"
      },
      "iconPosition": 22,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "LIGHT"
      ],
      "resistances": [
        "WATER",
        "ICE",
        "FLYING"
      ],
      "weaknesses": [
        "FIRE",
        "FIGHTING",
        "STEEL"
      ]
    },
    {
      "index": 23,
      "typeId": "SOUND",
      "name": "Sound",
      "sourceFiles": [
        "types_dragonscale.txt"
      ],
      "fields": {
        "Name": "Sound",
        "IconPosition": "23",
        "Weaknesses": "ELECTRIC,ROCK,ICE,FIRE",
        "Resistances": "NORMAL,PSYCHIC,FLYING,DRAGON,GHOST"
      },
      "iconPosition": 23,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [
        "NORMAL",
        "PSYCHIC",
        "FLYING",
        "DRAGON",
        "GHOST"
      ],
      "weaknesses": [
        "ELECTRIC",
        "ROCK",
        "ICE",
        "FIRE"
      ]
    },
    {
      "index": 24,
      "typeId": "TIME",
      "name": "Time",
      "sourceFiles": [
        "types_dragonscale.txt"
      ],
      "fields": {
        "Name": "Time",
        "IconPosition": "24",
        "Weaknesses": "ICE,DARK",
        "Resistances": "PSYCHIC,GHOST,SOUND,STEEL"
      },
      "iconPosition": 24,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [],
      "resistances": [
        "PSYCHIC",
        "GHOST",
        "SOUND",
        "STEEL"
      ],
      "weaknesses": [
        "ICE",
        "DARK"
      ]
    },
    {
      "index": 25,
      "typeId": "SPACE",
      "name": "Space",
      "sourceFiles": [
        "types_dragonscale.txt"
      ],
      "fields": {
        "Name": "Space",
        "IconPosition": "25",
        "Weaknesses": "SHADOW,ELECTRIC",
        "Resistances": "FIGHTING,FLYING",
        "Immunities": "SOUND"
      },
      "iconPosition": 25,
      "isPseudoType": false,
      "isSpecialType": false,
      "immunities": [
        "SOUND"
      ],
      "resistances": [
        "FIGHTING",
        "FLYING"
      ],
      "weaknesses": [
        "SHADOW",
        "ELECTRIC"
      ]
    }
  ]
};

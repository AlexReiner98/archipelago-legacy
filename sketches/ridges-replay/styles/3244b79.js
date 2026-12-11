// Ridges, rebuilt from scratch: built by build.js from src/.
// --- random.js
// A seeded random source: the same seed gives the same land.
function random(seed) {
  let s = hash(String(seed)) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h
}

// --- glyphs.js
// Georgia's capitals, from src/glyphs.js.
const GLYPHS = {"unitsPerEm":2048,"chars":{" ":[494,""],"&":[1455,"M1454 828Q1395 823 1335 805Q1275 786 1243 746Q1222 722 1201 675Q1179 628 1149 564Q1119 500 1088 438Q1057 376 1008 314Q1048 266 1106 210Q1164 153 1205 128Q1245 105 1319 89Q1392 73 1439 71L1439 0L1027 0L878 170Q845 134 803 96Q760 57 713 29Q661 -1 609 -18Q556 -35 485 -35Q411 -35 338 -13Q265 8 205 55Q147 101 111 173Q75 245 75 345Q75 469 141 570Q206 670 385 783Q304 890 259 968Q214 1046 214 1143Q214 1212 242 1270Q269 1327 319 1370Q365 1409 431 1431Q497 1453 565 1453Q645 1453 706 1428Q766 1402 804 1361Q839 1323 858 1273Q876 1223 876 1173Q876 1053 802 967Q727 880 596 811Q690 684 780 580Q870 475 953 374Q1020 481 1057 576Q1094 670 1094 742Q1094 774 1048 793Q1001 811 919 828L919 899L1454 899L1454 828ZM747 1153Q747 1255 702 1310Q657 1364 574 1364Q527 1364 496 1345Q465 1326 443 1297Q423 1269 414 1237Q405 1205 405 1180Q405 1111 441 1041Q477 970 553 870Q656 928 702 996Q747 1063 747 1153ZM825 228Q732 346 616 487Q499 627 429 724Q348 668 315 593Q281 517 281 420Q281 284 359 195Q436 105 566 105Q639 105 710 137Q780 168 825 228Z"],",":[552,"M429 35Q429 -37 397 -101Q364 -165 322 -211Q279 -259 231 -296Q183 -333 143 -354L97 -287Q145 -257 183 -227Q221 -197 245 -167Q275 -132 296 -91Q317 -50 323 2L272 2Q205 2 168 37Q130 72 130 131Q130 173 164 213Q198 252 257 252Q343 252 386 195Q429 137 429 35Z"],"-":[766,"M681 465L85 465L85 622L681 622L681 465Z"],".":[552,"M415 115Q415 59 375 20Q334 -20 278 -20Q222 -20 182 20Q141 59 141 115Q141 171 182 212Q222 252 278 252Q334 252 375 212Q415 171 415 115Z"],"?":[980,"M771 1329Q826 1271 853 1199Q879 1126 879 1041Q879 856 761 739Q643 622 437 598L437 377L345 377L345 756Q408 761 470 777Q532 792 581 827Q632 864 661 917Q689 969 689 1063Q689 1213 626 1293Q562 1373 440 1373Q394 1373 360 1360Q325 1346 309 1334Q314 1310 323 1265Q331 1220 331 1196Q331 1159 299 1129Q267 1098 206 1098Q152 1098 129 1135Q106 1172 106 1221Q106 1261 128 1300Q150 1338 197 1374Q237 1406 306 1429Q374 1452 448 1452Q554 1452 636 1419Q718 1385 771 1329ZM531 115Q531 59 491 20Q450 -20 394 -20Q338 -20 298 20Q257 59 257 115Q257 171 298 212Q338 252 394 252Q450 252 491 212Q531 171 531 115Z"],"A":[1374,"M1421 0L830 0L830 71Q908 76 960 91Q1011 106 1011 128Q1011 137 1009 150Q1007 163 1003 173L885 491L388 491Q360 421 343 369Q325 317 311 273Q298 230 293 203Q288 176 288 159Q288 119 351 97Q414 75 493 71L493 0L-41 0L-41 71Q-15 73 24 83Q63 92 88 108Q128 135 150 165Q172 194 193 246Q300 513 429 846Q558 1179 659 1439L739 1439L1212 215Q1227 176 1246 152Q1265 128 1299 105Q1322 91 1359 82Q1396 72 1421 71L1421 0ZM849 580L634 1130L423 580L849 580Z"],"B":[1339,"M1104 661Q1166 619 1207 551Q1248 483 1248 386Q1248 287 1205 214Q1162 141 1093 94Q1026 48 942 24Q857 0 767 0L95 0L95 71Q119 73 165 80Q211 86 231 95Q262 109 275 133Q288 156 288 193L288 1213Q288 1247 277 1273Q265 1299 231 1315Q201 1330 164 1338Q127 1346 102 1348L102 1419L757 1419Q833 1419 903 1404Q972 1389 1035 1351Q1094 1316 1132 1256Q1170 1196 1170 1110Q1170 1035 1143 977Q1116 918 1067 876Q1021 836 962 809Q902 781 833 766L833 757Q894 750 970 727Q1045 703 1104 661ZM863 875Q900 918 915 969Q929 1020 929 1090Q929 1207 865 1274Q801 1340 663 1340Q631 1340 583 1339Q534 1337 501 1336L501 791L628 791Q710 791 769 812Q827 833 863 875ZM1001 422Q1001 548 917 629Q832 710 675 710Q611 710 567 709Q523 707 501 706L501 206Q501 143 552 111Q603 79 694 79Q843 79 922 166Q1001 253 1001 422Z"],"C":[1315,"M723 -33Q596 -33 480 17Q363 67 273 161Q184 255 131 391Q78 526 78 696Q78 866 130 1005Q182 1143 274 1243Q365 1342 489 1396Q613 1450 754 1450Q859 1450 944 1424Q1029 1398 1106 1351L1147 1419L1227 1419L1236 913L1154 913Q1138 987 1106 1074Q1074 1160 1031 1220Q983 1288 917 1327Q851 1365 766 1365Q669 1365 586 1322Q502 1279 441 1195Q383 1114 350 989Q317 864 317 710Q317 574 352 461Q386 347 450 261Q514 176 602 128Q689 80 797 80Q878 80 946 106Q1014 131 1064 173Q1114 217 1152 273Q1190 329 1214 395L1289 359Q1203 148 1061 58Q919 -33 723 -33Z"],"D":[1534,"M1457 701Q1457 520 1389 387Q1321 254 1212 169Q1102 84 965 42Q828 0 682 0L94 0L94 71Q123 71 170 77Q216 82 231 89Q261 102 275 128Q288 153 288 189L288 1213Q288 1247 277 1274Q265 1301 231 1317Q200 1332 164 1339Q128 1346 102 1348L102 1419L722 1419Q850 1419 974 1380Q1098 1340 1190 1273Q1315 1184 1386 1040Q1457 896 1457 701ZM1212 702Q1212 845 1174 961Q1136 1076 1063 1162Q994 1244 894 1291Q793 1338 670 1338Q629 1338 578 1337Q526 1335 501 1334L501 243Q501 152 554 117Q607 82 717 82Q844 82 939 127Q1034 172 1093 252Q1155 336 1184 447Q1212 557 1212 702Z"],"E":[1338,"M1291 418L1264 0L86 0L86 71Q116 73 166 80Q216 86 231 93Q263 108 276 132Q288 156 288 193L288 1213Q288 1246 277 1272Q266 1297 231 1313Q204 1326 159 1336Q113 1346 86 1348L86 1419L1184 1419L1184 1077L1109 1077Q1089 1153 1023 1239Q956 1324 896 1332Q865 1336 822 1338Q779 1340 724 1340L501 1340L501 776L661 776Q738 776 774 791Q809 805 836 839Q858 868 874 917Q889 965 894 1008L969 1008L969 453L894 453Q890 501 873 555Q855 608 836 632Q805 671 766 683Q726 695 661 695L501 695L501 269Q501 205 510 168Q519 131 545 112Q571 93 616 88Q661 82 744 82Q777 82 831 82Q885 82 922 86Q960 90 1001 101Q1041 111 1058 129Q1104 177 1155 275Q1205 372 1219 418L1291 418Z"],"F":[1227,"M1199 1064L1124 1064Q1103 1143 1037 1233Q970 1323 909 1332Q878 1336 836 1338Q793 1340 739 1340L501 1340L501 770L664 770Q738 770 779 786Q820 801 849 833Q869 855 886 902Q902 948 907 1001L983 1001L983 444L907 444Q904 488 887 544Q869 600 849 625Q819 662 774 676Q728 689 664 689L501 689L501 200Q501 167 514 141Q527 115 560 99Q575 92 625 82Q675 72 701 71L701 0L86 0L86 71Q116 73 166 78Q216 82 231 89Q261 102 275 128Q288 153 288 189L288 1213Q288 1246 277 1272Q266 1297 231 1313Q204 1326 159 1336Q113 1346 86 1348L86 1419L1199 1419L1199 1064Z"],"G":[1485,"M1471 567Q1447 564 1407 558Q1366 551 1341 539Q1311 524 1299 497Q1286 469 1286 432L1286 322Q1286 202 1288 160Q1289 118 1291 91Q1158 31 1026 -1Q894 -33 767 -33Q631 -33 505 18Q379 69 285 163Q190 258 134 394Q78 530 78 698Q78 860 132 999Q185 1137 283 1239Q378 1339 510 1395Q641 1450 791 1450Q911 1450 1000 1421Q1089 1392 1157 1351L1198 1419L1278 1419L1287 923L1205 923Q1184 1005 1153 1085Q1122 1164 1073 1227Q1024 1290 954 1328Q883 1365 785 1365Q678 1365 594 1322Q510 1278 448 1192Q387 1109 354 985Q321 861 321 708Q321 573 354 454Q386 334 448 247Q510 158 603 107Q696 56 814 56Q902 56 975 83Q1047 110 1077 140Q1085 192 1086 245Q1086 298 1086 335L1086 413Q1086 455 1075 488Q1063 520 1027 535Q994 550 938 558Q881 565 849 567L849 640L1471 640L1471 567Z"],"H":[1669,"M1567 0L978 0L978 71Q1002 73 1048 77Q1093 81 1110 89Q1140 101 1154 126Q1168 150 1168 189L1168 694L501 694L501 200Q501 165 513 141Q524 117 558 99Q575 90 619 81Q662 72 687 71L687 0L98 0L98 71Q122 73 168 77Q213 81 230 89Q260 101 274 126Q288 150 288 189L288 1213Q288 1245 275 1272Q262 1298 230 1313Q203 1326 165 1336Q126 1346 98 1348L98 1419L687 1419L687 1348Q659 1347 619 1339Q578 1331 558 1324Q524 1312 513 1284Q501 1256 501 1223L501 783L1168 783L1168 1213Q1168 1245 1155 1272Q1142 1298 1110 1313Q1083 1326 1045 1336Q1006 1346 978 1348L978 1419L1567 1419L1567 1348Q1539 1347 1499 1339Q1458 1331 1438 1324Q1404 1312 1393 1284Q1381 1256 1381 1223L1381 200Q1381 165 1393 141Q1404 117 1438 99Q1455 90 1499 81Q1542 72 1567 71L1567 0Z"],"I":[798,"M718 0L79 0L79 71Q106 73 157 77Q208 81 229 89Q262 102 277 125Q292 147 292 187L292 1215Q292 1250 281 1274Q270 1297 229 1313Q199 1325 154 1336Q108 1346 79 1348L79 1419L718 1419L718 1348Q687 1347 644 1341Q601 1334 569 1324Q531 1312 518 1285Q505 1258 505 1225L505 198Q505 165 520 140Q534 114 569 99Q590 91 638 82Q685 72 718 71L718 0Z"],"J":[1060,"M1006 1348Q978 1347 937 1341Q895 1334 866 1324Q832 1312 820 1284Q808 1256 808 1223L808 382Q808 316 782 242Q755 168 704 110Q645 42 564 4Q482 -34 377 -34Q214 -34 113 58Q11 149 11 304Q11 372 46 425Q81 477 148 477Q208 477 245 444Q281 410 281 355Q281 323 268 291Q255 259 239 234Q224 211 205 180Q186 149 178 124Q199 91 244 66Q288 41 363 41Q436 41 483 75Q529 108 552 164Q574 216 584 292Q593 368 593 462L593 1213Q593 1248 582 1272Q570 1295 534 1313Q503 1329 457 1338Q410 1346 380 1348L380 1419L1006 1419L1006 1348Z"],"K":[1422,"M1475 0L1077 0Q962 178 822 354Q681 529 527 694L501 694L501 200Q501 167 514 141Q526 115 559 99Q575 92 619 82Q662 72 691 71L691 0L102 0L102 71Q125 73 169 77Q213 81 231 89Q261 102 275 128Q288 153 288 189L288 1213Q288 1247 277 1272Q265 1297 231 1313Q204 1326 167 1336Q130 1346 102 1348L102 1419L691 1419L691 1348Q663 1347 621 1339Q579 1331 559 1324Q525 1312 513 1284Q501 1256 501 1223L501 733L521 733Q611 809 698 892Q785 974 856 1056Q935 1147 972 1202Q1008 1256 1008 1298Q1008 1313 990 1323Q971 1332 947 1338Q919 1344 897 1346Q875 1347 861 1348L861 1419L1393 1419L1393 1348Q1390 1348 1380 1347Q1370 1346 1357 1345Q1343 1344 1329 1341Q1315 1338 1293 1334Q1258 1326 1221 1309Q1183 1291 1159 1265Q1056 1148 944 1023Q832 898 722 795Q874 623 974 499Q1073 375 1185 234Q1228 180 1271 148Q1314 115 1345 99Q1371 86 1410 79Q1449 72 1475 71L1475 0Z"],"L":[1236,"M1237 422L1207 0L98 0L98 71Q122 73 168 78Q213 83 231 91Q261 104 275 129Q288 154 288 193L288 1209Q288 1243 277 1269Q265 1295 231 1311Q208 1323 167 1335Q125 1346 98 1348L98 1419L697 1419L697 1348Q669 1347 625 1338Q580 1329 560 1322Q526 1310 514 1281Q501 1252 501 1219L501 266Q501 200 508 164Q514 127 538 107Q561 89 607 84Q652 78 734 78Q771 78 811 80Q851 82 887 88Q922 94 952 105Q981 115 995 131Q1036 177 1091 271Q1145 364 1166 422L1237 422Z"],"M":[1899,"M1806 0L1179 0L1179 71Q1213 72 1267 78Q1320 84 1340 95Q1371 114 1386 139Q1400 163 1400 200L1400 1232L1385 1232L901 23L851 23L390 1257L377 1257L377 410Q377 287 393 223Q408 159 440 131Q462 110 531 91Q600 72 621 71L621 0L48 0L48 71Q93 75 143 86Q192 97 219 119Q254 147 267 205Q280 263 280 399L280 1125Q280 1188 265 1228Q250 1268 222 1293Q191 1320 146 1333Q101 1346 57 1348L57 1419L541 1419L947 355L1294 1245Q1313 1294 1327 1348Q1340 1401 1341 1419L1804 1419L1804 1348Q1776 1347 1733 1339Q1689 1331 1669 1324Q1635 1312 1623 1284Q1611 1256 1611 1223L1611 200Q1611 165 1623 141Q1635 117 1669 99Q1687 89 1733 81Q1779 72 1806 71L1806 0Z"],"N":[1571,"M1554 1348Q1526 1347 1468 1332Q1410 1317 1385 1301Q1349 1276 1337 1205Q1324 1134 1324 1025L1324 -14L1237 -14L377 1147L377 415Q377 292 393 226Q408 160 440 132Q463 110 535 91Q607 72 630 71L630 0L48 0L48 71Q75 73 139 91Q203 108 219 122Q254 150 267 208Q280 265 280 404L280 1103Q280 1149 264 1195Q248 1241 221 1266Q185 1299 124 1323Q62 1346 24 1348L24 1419L429 1419L1227 337L1227 1012Q1227 1136 1211 1203Q1195 1269 1165 1291Q1137 1310 1074 1328Q1010 1346 977 1348L977 1419L1554 1419L1554 1348Z"],"O":[1524,"M1244 1251Q1338 1153 1391 1015Q1444 876 1444 708Q1444 539 1390 401Q1336 263 1240 166Q1147 70 1024 18Q901 -34 762 -34Q614 -34 489 22Q363 77 273 176Q183 273 132 412Q80 550 80 708Q80 881 134 1017Q188 1152 283 1251Q377 1349 502 1401Q626 1453 762 1453Q903 1453 1028 1400Q1153 1347 1244 1251ZM1095 245Q1151 336 1177 451Q1202 566 1202 708Q1202 854 1174 976Q1145 1098 1090 1184Q1035 1269 952 1317Q869 1364 762 1364Q642 1364 558 1309Q474 1254 421 1162Q371 1074 347 956Q322 838 322 708Q322 564 348 448Q374 332 430 242Q484 154 566 105Q648 55 762 55Q869 55 955 105Q1041 155 1095 245Z"],"P":[1249,"M1184 1069Q1184 958 1141 873Q1097 787 1020 731Q944 675 853 649Q762 623 660 623L501 623L501 193Q501 158 513 132Q524 105 560 91Q578 84 624 78Q669 72 707 71L707 0L98 0L98 71Q122 73 168 78Q213 83 231 91Q261 104 275 129Q288 154 288 193L288 1217Q288 1252 278 1280Q268 1308 231 1322Q193 1335 156 1341Q118 1346 91 1348L91 1419L739 1419Q937 1419 1061 1324Q1184 1228 1184 1069ZM880 827Q914 875 925 927Q936 978 936 1019Q936 1076 923 1135Q909 1194 876 1238Q841 1285 784 1311Q727 1337 642 1337L501 1337L501 710L603 710Q711 710 779 744Q846 777 880 827Z"],"Q":[1524,"M1244 1251Q1338 1153 1391 1015Q1444 876 1444 708Q1444 574 1409 460Q1374 346 1310 256Q1249 170 1165 106Q1081 42 977 5Q979 -105 1056 -192Q1133 -280 1222 -280Q1304 -280 1347 -274Q1390 -269 1418 -264L1418 -343Q1373 -356 1306 -370Q1238 -385 1118 -385Q1051 -385 987 -365Q923 -346 871 -303Q819 -260 785 -194Q750 -128 740 -32Q597 -27 475 30Q353 86 266 184Q178 283 129 417Q80 550 80 708Q80 881 134 1017Q188 1152 283 1251Q377 1349 502 1401Q626 1453 762 1453Q903 1453 1028 1400Q1153 1347 1244 1251ZM1095 245Q1151 336 1177 451Q1202 566 1202 708Q1202 854 1174 976Q1145 1098 1090 1184Q1035 1269 952 1317Q869 1364 762 1364Q642 1364 558 1309Q474 1254 421 1162Q371 1074 347 956Q322 838 322 708Q322 564 348 448Q374 332 430 242Q484 154 566 105Q648 55 762 55Q869 55 955 105Q1041 155 1095 245Z"],"R":[1437,"M1480 0L1098 0Q971 199 869 344Q766 489 646 643L501 643L501 193Q501 158 512 132Q523 105 559 91Q577 84 622 78Q667 72 698 71L698 0L98 0L98 71Q122 73 168 78Q213 83 231 91Q261 104 275 129Q288 154 288 193L288 1219Q288 1254 278 1281Q268 1308 231 1322Q206 1331 166 1339Q126 1346 98 1348L98 1419L753 1419Q843 1419 922 1401Q1001 1382 1065 1341Q1127 1301 1164 1237Q1201 1172 1201 1081Q1201 999 1176 936Q1151 873 1102 827Q1057 784 994 753Q931 721 855 699Q960 560 1030 465Q1099 370 1200 234Q1244 174 1280 146Q1315 117 1350 99Q1376 86 1415 79Q1454 72 1480 71L1480 0ZM954 1058Q954 1187 880 1263Q806 1338 671 1338L501 1338L501 729L632 729Q770 729 862 818Q954 906 954 1058Z"],"S":[1149,"M981 651Q1026 601 1048 542Q1069 482 1069 403Q1069 215 930 93Q791 -29 585 -29Q490 -29 395 1Q300 30 231 72L188 -1L108 -1L94 485L175 485Q200 395 234 323Q267 250 322 187Q374 128 444 93Q513 58 605 58Q674 58 726 76Q777 94 809 127Q841 160 857 205Q872 249 872 307Q872 392 824 466Q776 539 681 577Q616 603 532 635Q448 666 387 694Q267 748 201 836Q134 923 134 1064Q134 1145 167 1215Q200 1285 261 1340Q319 1392 398 1422Q477 1451 563 1451Q661 1451 739 1421Q816 1391 880 1351L921 1419L1001 1419L1009 948L928 948Q906 1029 879 1103Q851 1177 807 1237Q764 1295 702 1330Q640 1364 550 1364Q455 1364 388 1303Q321 1242 321 1154Q321 1062 364 1002Q407 941 489 902Q562 867 633 842Q703 816 769 787Q829 761 885 728Q940 695 981 651Z"],"T":[1267,"M1251 1034L1182 1034Q1173 1070 1150 1120Q1126 1169 1097 1213Q1067 1259 1032 1294Q996 1328 963 1333Q932 1337 885 1339Q838 1341 798 1341L740 1341L740 206Q740 173 754 146Q768 118 803 103Q821 96 879 84Q936 72 968 71L968 0L298 0L298 71Q326 73 384 79Q441 85 463 94Q496 107 512 132Q527 156 527 197L527 1341L469 1341Q438 1341 392 1340Q346 1338 304 1333Q271 1329 236 1294Q200 1258 170 1213Q140 1168 117 1118Q94 1067 85 1034L15 1034L15 1419L1251 1419L1251 1034Z"],"U":[1549,"M1533 1348Q1505 1347 1451 1336Q1397 1325 1363 1303Q1329 1280 1316 1208Q1303 1136 1303 1032L1303 415Q1303 297 1254 210Q1205 123 1125 67Q1046 13 959 -10Q871 -34 791 -34Q663 -34 563 0Q463 33 395 90Q328 147 294 221Q260 294 260 374L260 1213Q260 1248 249 1272Q237 1295 202 1315Q177 1329 138 1338Q99 1346 74 1348L74 1419L665 1419L665 1348Q637 1347 595 1339Q552 1331 532 1324Q498 1312 487 1284Q475 1256 475 1223L475 439Q475 382 488 320Q500 257 537 203Q576 148 643 113Q710 78 827 78Q937 78 1012 113Q1086 148 1129 205Q1170 259 1187 318Q1204 377 1204 437L1204 1019Q1204 1130 1188 1201Q1172 1271 1141 1293Q1106 1318 1046 1332Q985 1346 953 1348L953 1419L1533 1419L1533 1348Z"],"V":[1365,"M1407 1348Q1381 1347 1344 1337Q1307 1326 1283 1311Q1249 1290 1229 1257Q1208 1224 1188 1179Q1121 1020 987 684Q853 347 711 -18L628 -18Q484 369 350 728Q216 1087 168 1213Q156 1244 136 1268Q116 1291 83 1312Q56 1329 23 1338Q-10 1346 -38 1348L-38 1419L549 1419L549 1348Q474 1344 423 1333Q371 1322 371 1294Q371 1283 375 1268Q379 1253 382 1244Q419 1146 502 925Q585 703 738 294Q814 479 913 731Q1012 983 1046 1077Q1079 1168 1085 1203Q1090 1238 1090 1260Q1090 1283 1070 1299Q1049 1314 1015 1325Q982 1335 948 1340Q914 1345 879 1348L879 1419L1407 1419L1407 1348Z"],"W":[1998,"M2028 1348Q2003 1347 1970 1337Q1937 1326 1909 1309Q1874 1287 1853 1259Q1831 1230 1815 1179Q1744 948 1650 640Q1556 331 1447 -18L1355 -18L997 1074L624 -18L536 -18Q437 332 331 709Q225 1085 189 1213Q180 1244 163 1268Q145 1292 115 1312Q90 1329 57 1338Q23 1346 -4 1348L-4 1419L575 1419L575 1348Q499 1344 446 1333Q392 1322 392 1296Q392 1286 395 1270Q398 1253 400 1243Q423 1155 482 953Q540 750 655 346L1009 1399L1107 1399L1464 323Q1536 571 1588 757Q1640 942 1674 1074Q1698 1167 1704 1202Q1710 1236 1710 1260Q1710 1294 1664 1317Q1617 1340 1513 1348L1513 1419L2028 1419L2028 1348Z"],"X":[1455,"M1457 0L793 0L793 71Q875 73 926 87Q976 100 976 128Q976 143 953 190Q930 237 894 295Q854 359 799 446Q744 532 690 611Q602 495 490 332Q378 168 378 139Q378 106 409 91Q439 75 543 71L543 0L13 0L13 71Q39 73 80 79Q120 84 146 97Q198 125 230 158Q261 190 293 234Q357 322 457 454Q557 585 634 693Q576 778 486 909Q396 1039 294 1188Q251 1251 227 1277Q202 1303 161 1322Q137 1333 95 1340Q52 1346 27 1348L27 1419L684 1419L684 1348Q626 1346 564 1334Q501 1321 501 1295Q501 1276 526 1229Q551 1181 585 1127Q620 1071 663 1003Q706 935 768 846Q881 999 963 1122Q1045 1245 1045 1282Q1045 1314 1008 1329Q970 1344 881 1348L881 1419L1410 1419L1410 1348Q1385 1347 1345 1341Q1304 1334 1277 1322Q1225 1297 1200 1268Q1174 1239 1131 1184Q1051 1081 984 991Q916 900 821 770Q901 656 1000 511Q1098 366 1188 234Q1219 189 1259 149Q1299 108 1324 93Q1348 79 1389 76Q1429 72 1457 71L1457 0Z"],"Y":[1260,"M1314 1348Q1297 1347 1260 1335Q1223 1322 1207 1310Q1168 1286 1154 1273Q1140 1260 1100 1205Q1022 1095 956 982Q890 869 791 695Q754 631 742 592Q730 553 730 479L730 208Q730 172 745 146Q759 119 794 103Q815 95 869 84Q923 72 956 71L956 0L292 0L292 71Q320 73 376 79Q432 84 454 93Q490 108 504 134Q517 160 517 198L517 543Q517 559 498 602Q478 644 451 696Q391 812 318 947Q245 1082 191 1178Q158 1235 133 1264Q107 1293 74 1315Q50 1330 17 1338Q-17 1346 -44 1348L-44 1419L561 1419L561 1348Q459 1346 417 1334Q375 1322 375 1300Q375 1294 381 1279Q387 1264 398 1241Q411 1215 429 1182Q447 1148 463 1117Q510 1028 559 940Q608 851 687 709Q844 962 927 1104Q1009 1245 1009 1273Q1009 1296 992 1310Q975 1324 947 1332Q918 1340 884 1343Q850 1345 821 1348L821 1419L1314 1419L1314 1348Z"],"Z":[1232,"M1214 443L1167 0L27 0L27 35L920 1340L593 1340Q536 1340 498 1338Q459 1336 427 1330Q361 1317 279 1221Q196 1125 154 1018L84 1018L127 1419L1190 1419L1190 1384L297 79L634 79Q719 79 815 91Q911 103 940 132Q1005 194 1061 284Q1117 374 1144 443L1214 443Z"]}}

// --- face.js
// A face from a glyph table (each character its advance and outline in font
// units, y up), answering as ttf.js's font does: path data for a line of text.
function face({ unitsPerEm, chars }) {
  return {
    unitsPerEm,
    line(text, { x = 0, y = 0, size = 100, track = 0 } = {}) {
      const s = size / unitsPerEm
      let pen = x, d = ''
      for (const ch of text) {
        const [advance, outline] = chars[ch] || chars['?'] || [unitsPerEm / 2, '']
        let i = 0
        d += outline.replace(/-?[\d.]+/g, n => (i++ % 2 ? y - n * s : pen + n * s).toFixed(1))
        pen += advance * s + track * size
      }
      return { d, width: pen - x - track * size }
    },
  }
}

// --- chains.js
// Chains: each archipelago a gentle arc of islands, laid in the bands above and
// below the name. Hierarchy says how unequal the islands are (even, or a few
// large among many small); the islands are what the land is raised from in
// "Land from chains", and the arcs are what "Diffusion along chains" follows.
function chains(rnd, { count = 7, hierarchy = 0, land = 0.3 } = {}) {
  const lines = [], isles = []
  for (let k = 0; k < count; k++) {
    // Alternate above and below the name, spread along the width.
    const above = k % 2 === 0
    const half = Math.ceil(count / 2), j = Math.floor(k / 2)
    const cx = 0.14 + 0.72 * ((j + 0.2 + 0.6 * rnd()) / half)
    const cy = above ? 0.18 + 0.12 * rnd() : 0.68 + 0.14 * rnd()
    const len = (0.5 + 0.5 * rnd()) * 0.7 / half, tilt = (rnd() - 0.5) * 1.2, bend = (rnd() - 0.5) * 0.12
    const at = t => {
      const s = t - 0.5
      return { x: cx + s * len * Math.cos(tilt), y: cy + s * len * Math.sin(tilt) * 0.5 + bend * (1 - 4 * s * s) }
    }
    const line = Array.from({ length: 17 }, (_, i) => at(i / 16))
    lines.push(line)
    const n = 2 + Math.floor(rnd() * 4)
    // Sizes by rank: even when hierarchy is 0, falling off steeply when it is 1.
    const ranks = Array.from({ length: n }, (_, i) => i).sort(() => rnd() - 0.5)
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.3 + 0.4 * rnd()) / n)
      const r = Math.sqrt(land / 0.3) * 0.08 * (1 + 1.1 * hierarchy) * (ranks[i] + 1) ** (-1.6 * hierarchy) * (0.8 + 0.4 * rnd())
      isles.push({ x: p.x, y: p.y, r, k })
    }
  }
  return {
    lines, isles,
    // How far a point is from the nearest arc, and whose arc it is.
    near(fx, fy) {
      let best = Infinity, who = 0
      lines.forEach((line, k) => {
        for (let i = 1; i < line.length; i++) {
          const d = segment(fx, fy, line[i - 1], line[i])
          if (d < best) { best = d; who = k }
        }
      })
      return { d: best, k: who }
    },
    // The islands' field: above 0 inside one, 1 at its heart; and whose it is.
    raise(fx, fy) {
      let best = -Infinity, who = 0
      for (const s of isles) {
        const dx = (fx - s.x) * 1.9, dy = fy - s.y
        const v = 1 - Math.sqrt(dx * dx + dy * dy) / s.r
        if (v > best) { best = v; who = s.k }
      }
      return { v: best, k: who }
    },
  }
}

function segment(px, py, a, b) {
  const ax = a.x * 1.9, ay = a.y, bx = b.x * 1.9, by = b.y, x = px * 1.9
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - t * dx, py - ay - t * dy)
}

// --- letter.js
// A letter seeded in the land: its outline (path data in the frame's units, as
// face.line gives it) filled on the land's grid, 1 inside and 0 outside, then
// softened by how strongly the land is to keep to it.
function letterMask(d, { cols, rows, width = 1200, height = 630, soft = 0 }) {
  const edges = []
  let x0 = 0, y0 = 0, px = 0, py = 0
  const to = (x, y) => { edges.push([px, py, x, y]); px = x; py = y }
  const nums = d.match(/[MLQZ]|-?[\d.]+/g) || []
  for (let i = 0; i < nums.length;) {
    const c = nums[i++]
    if (c === 'M') { if (px !== x0 || py !== y0) to(x0, y0); px = x0 = +nums[i++]; py = y0 = +nums[i++] }
    else if (c === 'L') to(+nums[i++], +nums[i++])
    else if (c === 'Q') {
      const cx = +nums[i++], cy = +nums[i++], ex = +nums[i++], ey = +nums[i++], sx = px, sy = py
      for (let t = 0.125; t <= 1; t += 0.125) {
        const u = 1 - t
        to(u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sy + 2 * u * t * cy + t * t * ey)
      }
    } else if (c === 'Z') to(x0, y0)
  }
  const mask = new Float32Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    const y = (r / (rows - 1)) * height
    const cross = []
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= y) === (by <= y)) continue
      cross.push([ax + (y - ay) / (by - ay) * (bx - ax), by > ay ? 1 : -1])
    }
    cross.sort((a, b) => a[0] - b[0])
    // Nonzero winding: inside wherever the running sum is not zero.
    let wind = 0
    for (let j = 0; j < cross.length - 1; j++) {
      wind += cross[j][1]
      if (!wind) continue
      const c0 = Math.ceil(cross[j][0] / width * (cols - 1)), c1 = Math.floor(cross[j + 1][0] / width * (cols - 1))
      for (let c = Math.max(0, c0); c <= Math.min(cols - 1, c1); c++) mask[r * cols + c] = 1
    }
  }
  return soft >= 1 ? blur(mask, cols, rows, Math.round(soft)) : mask
}

// A box blur, run twice, of the given radius in cells.
function blur(a, cols, rows, r) {
  let src = a
  for (let pass = 0; pass < 4; pass++) {
    const out = new Float32Array(src.length), horiz = pass % 2 === 0
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let s = 0, n = 0
      for (let k = -r; k <= r; k++) {
        const xx = horiz ? x + k : x, yy = horiz ? y : y + k
        if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue
        s += src[yy * cols + xx]; n++
      }
      out[y * cols + x] = s / n
    }
    src = out
  }
  return src
}

// --- land.js
// Land: where it may be and how high it stands, in one of four modes. The
// default grows a reaction-diffusion pattern (Gray-Scott) over the whole sea
// patch; the others take a field of noise, chains of islands, or the pattern
// kept along the chains. The land is kept clear of the name and the frame's
// edges, may be seeded with a letter, and is raised from the shore to peaks.

// Feed and kill along the Pattern dial: spots at 0, worms at 0.7, coral at 1.
const PATTERNS = [[0, 0.0367, 0.0649], [0.7, 0.046, 0.063], [1, 0.0545, 0.062]]
const ONE_FIELD = 6 // the place whose colours "one field" takes: the grey blues

function land(opts = {}) {
  const o = {
    seed: 1, cols: 240, rows: 126, steps: 3000, mode: 'diffusion', pattern: 0.7, scale: 1,
    archipelagos: 7, variety: 0.25, warp: 0.5, noise: 0.2, land: 0.3, edges: 0.35,
    islands: 0, slopeVariety: 0.3, peaks: 0, rugged: 0.8, relief: 1, foothills: 0.5,
    repeat: false, hierarchy: 0, age: 0, letter: null, clearing: null, slope: 0.18, grain: 2.1,
    ...Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)),
  }
  const rnd = random(o.seed)
  // The dials' own noises draw from a second source, so the preset's land stays as it was.
  const more = random(o.seed + ' dials')
  const { cols, rows, mode } = o
  const n = cols * rows
  // With Repeat on, the field is read twice across the width, and grown so it tiles.
  const across = fx => (o.repeat ? (fx * 2) % 1 : fx)
  // The pattern is grown on a coarser grid, so its worms are broad as islands.
  const coarse = { ...o, cols: Math.round(cols / o.grain / (o.repeat ? 2 : 1)), rows: Math.round(rows / o.grain) }
  const grown = mode === 'diffusion' || mode === 'along' ? diffuse(coarse, rnd, more) : null
  // Whose colours: one place per archipelago, standing round the middle as round a name.
  const centres = []
  for (let k = 0; k < o.archipelagos; k++) {
    const a = 2 * Math.PI * (k + 0.6 * rnd()) / o.archipelagos
    centres.push({ x: 0.5 + 0.4 * Math.cos(a), y: 0.5 + 0.34 * Math.sin(a) })
  }
  const loop = o.repeat
  const warp = noise(rnd, 5, loop)
  const relief = noise(rnd, 23, loop)
  const broad = noise(more, 12, loop), fine = noise(more, 9, loop), lean = noise(more, 4, loop), knoll = noise(more, 11, loop)
  const chain = mode === 'chains' || mode === 'along'
    ? chains(more, { count: o.archipelagos, hierarchy: mode === 'chains' ? o.hierarchy : 0, land: o.land }) : null
  const pattern = new Float32Array(n), rough = new Float32Array(n)
  const reach = new Float32Array(n), band = new Float32Array(n).fill(1)
  const place = new Uint8Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x
    const fx = x / (cols - 1), fy = y / (rows - 1), ax = across(fx)
    const wx = ax + 0.08 * o.warp * (warp(ax * 3, fy * 3) - 0.5)
    const wy = fy + 0.08 * o.warp * (warp(ax * 3 + 7, fy * 3 + 3) - 0.5)
    // Noise mixed into the pattern gathers it into masses (pure: none, mixed: all).
    const mass = fbm(broad, ax, fy, 3)
    let p = grown ? sample(grown, coarse.cols, coarse.rows, ax * (coarse.cols - 1), fy * (coarse.rows - 1)) : 0
    if (mode === 'noise') { p = mass; place[i] = ONE_FIELD }
    else if (mode === 'chains') {
      // Each island's shore is roughened by noise, so they are not discs.
      const r = chain.raise(wx, wy)
      p = Math.max(0, Math.min(1, 0.5 + r.v + 0.5 * (fbm(fine, ax, fy, 1) - 0.5)))
      place[i] = r.k
    } else {
      p = (1 - o.noise) * p + o.noise * mass
      // Land may be anywhere in the sea patch; the archipelagos only say whose
      // colours a stretch of it takes (the nearest place, after the warp).
      if (mode === 'along') place[i] = chain.near(wx, wy).k
      else {
        let near = Infinity
        centres.forEach((c, k) => {
          const dx = (wx - c.x) * 1.9, dy = wy - c.y, dd = dx * dx + dy * dy
          if (dd < near) { near = dd; place[i] = k }
        })
      }
    }
    // Heights are roughened by the pattern itself, not by the noise mixed into where land is.
    rough[i] = grown && mode !== 'noise' ? sample(grown, coarse.cols, coarse.rows, ax * (coarse.cols - 1), fy * (coarse.rows - 1)) : p
    // Islands: thin channels of fine noise break the land into small pieces.
    if (o.islands > 0) p *= smooth(0, 0.3 * o.islands, Math.abs(2 * fine(ax * 9, fy * 9) - 1))
    pattern[i] = p
    let m = 1
    // The clearing: a rounded box round the name, its margin the Clearing dial.
    const c = o.clearing
    if (c) {
      const rx = (c.x1 - c.x0) / 2 + c.margin * 2.5, ry = (c.y1 - c.y0) / 2 + c.margin * 0.7
      const t = (Math.abs(fx - (c.x0 + c.x1) / 2) / rx) ** 4 + (Math.abs(fy - (c.y0 + c.y1) / 2) / ry) ** 4
      m *= smooth(0.6, 1.4, t)
    }
    const edge = Math.min(fx, 1 - fx, (fy - 0.1) * 1.9, (0.92 - fy) * 1.9)
    m *= smooth(0, 0.05 + 0.25 * o.edges, edge)
    // Along chains: the pattern is kept only within a band round each arc.
    if (mode === 'along') band[i] = 1 - smooth(0.05, 0.14, chain.near(wx, wy).d)
    reach[i] = m
  }
  // A letter: the land fills its strokes as the strength goes to clear, and
  // stays out of the rest, where the pattern is drowned to shallows.
  const seed = o.letter && letterMask(o.letter.d, { cols, rows, width: o.frame?.w, height: o.frame?.h, soft: 6 * (1 - o.letter.strength) })
  const wet = new Float32Array(n)
  for (let i = 0; i < n; i++) wet[i] = reach[i] * (mode === 'chains' ? pattern[i] : 0.5 + 0.5 * pattern[i])
  // Chains are their islands; the other modes keep the Land dial's share of the frame.
  // The shore is found before the bands narrow the land, so along chains is
  // the pattern's own land, kept where the arcs pass.
  const shore = mode === 'chains' ? 0.5 + 0.1 * o.age : quantile(wet, 1 - o.land * 0.8)
  for (let i = 0; i < n; i++) { wet[i] *= band[i]; reach[i] *= band[i] }
  // The letter's fill rises from the strength's middle: the pattern's own land
  // inside the letter (fragments) at the preset, the whole letter at clear.
  if (seed) for (let i = 0; i < n; i++) {
    const fill = smooth(0.5, 1, o.letter.strength) * seed[i]
    if (fill > 0) { wet[i] += (Math.max(wet[i], reach[i]) - wet[i]) * fill * 1.2; rough[i] = Math.max(rough[i], fill) }
  }
  const isLand = new Uint8Array(n)
  for (let i = 0; i < n; i++) isLand[i] = wet[i] > shore && (!seed || seed[i] > 0.5) ? 1 : 0
  const inland = distance(isLand, cols, rows, 1)
  const offshore = distance(isLand, cols, rows, 0)
  // Chains stand in wide shallows.
  const shelf = mode === 'chains' ? 8 : 5
  // Height: below 0 is water (its depth from the shore), above 0 land rising
  // inland, roughened by the pattern so ridges carry peaks.
  const h = new Float32Array(n)
  const sharp = 0.65 * o.rugged / 0.8
  for (let i = 0; i < n; i++) {
    const fx = across((i % cols) / (cols - 1)), fy = Math.floor(i / cols) / (rows - 1)
    if (!isLand[i]) {
      const drowned = seed && wet[i] > shore ? -0.2 - o.letter.strength : -1
      h[i] = Math.max(drowned, -Math.min(1, offshore[i] / shelf))
      continue
    }
    // Slope variety: how fast the land rises inland wanders across the frame.
    const rise = o.slope * Math.max(0.2, 1 + 1.6 * o.slopeVariety * (2 * lean(fx * 4, fy * 4) - 1))
    // Ridged noise: peaks along creases, so each row's skyline has its own summits.
    // Rugged weighs them: smooth hills at 0, the preset's peaks at 0.8.
    const crest = 1 - Math.abs(2 * relief(fx * 23 * 1.9, fy * 23) - 1)
    // Relief: heights follow the pattern (varied), or stand alike (even).
    const form = o.relief * (0.15 + 0.85 * rough[i] ** 1.5) + (1 - o.relief) * 0.6
    let v = Math.min(1, inland[i] * rise) * form * (1 - sharp * (1 - crest ** 2))
    // Foothills: low land gets more (or fewer) knolls than the preset's.
    v += (o.foothills - 0.5) * 0.5 * knoll(fx * 11, fy * 11) * (1 - v) ** 2
    // Age wears a chain's islands down.
    if (mode === 'chains') v *= 1 - 0.5 * o.age
    v = Math.max(0.01, v)
    // Peaks: the sea rises through the land, leaving summits above flat shallows.
    const sea = o.peaks * 0.85
    h[i] = v > sea ? (v - sea) / (1 - sea) : -0.2
  }
  return {
    cols, rows, h, reach, places: chain ? chain.lines.length : centres.length,
    place: (fx, fy) => place[Math.round(fy * (rows - 1)) * cols + Math.round(fx * (cols - 1))],
    at: (fx, fy) => sample(h, cols, rows, fx * (cols - 1), fy * (rows - 1)),
    sea: (fx, fy) => sample(reach, cols, rows, fx * (cols - 1), fy * (rows - 1)),
  }
}

function diffuse(o, rnd, more) {
  const { cols, rows } = o
  const n = cols * rows
  let u = new Float32Array(n).fill(1), v = new Float32Array(n)
  // Seeds are small patches: a single cell of V dies away.
  for (let k = 0; k < Math.max(8, Math.round(n / 120)); k++) {
    const cx = Math.floor(rnd() * cols), cy = Math.floor(rnd() * rows)
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
      const i = ((cy + y + rows) % rows) * cols + ((cx + x + cols) % cols)
      u[i] = 0.5; v[i] = 0.25 + 0.05 * rnd()
    }
  }
  // Variety: the pattern's place along its dial wanders across the frame, so
  // islands differ in size and shape (one kind at 0, many at 1).
  const vary = noise(more, 3, o.repeat)
  const feed = new Float32Array(n), kill = new Float32Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const [f, k] = feedKill(o.pattern + 0.6 * o.variety * (2 * vary(x / cols * 3, y / rows * 3) - 1))
    feed[y * cols + x] = f; kill[y * cols + x] = k
  }
  let u2 = new Float32Array(n), v2 = new Float32Array(n)
  const du = 0.2097 / o.scale, dv = 0.105 / o.scale, wrap = o.repeat
  for (let s = 0; s < o.steps; s++) {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const uvv = u[i] * v[i] * v[i]
      u2[i] = u[i] + du * lap(u, x, y, cols, rows, wrap) - uvv + feed[i] * (1 - u[i])
      v2[i] = v[i] + dv * lap(v, x, y, cols, rows, wrap) + uvv - (feed[i] + kill[i]) * v[i]
    }
    ;[u, u2] = [u2, u]
    ;[v, v2] = [v2, v]
  }
  let max = 0
  for (const a of v) max = Math.max(max, a)
  return v.map(a => a / (max || 1))
}

// Feed and kill at a point along the Pattern dial.
function feedKill(t) {
  t = Math.max(0, Math.min(1, t))
  for (let j = 1; j < PATTERNS.length; j++) {
    const [t1, f1, k1] = PATTERNS[j], [t0, f0, k0] = PATTERNS[j - 1]
    if (t <= t1) { const s = (t - t0) / (t1 - t0); return [f0 + s * (f1 - f0), k0 + s * (k1 - k0)] }
  }
  return PATTERNS.at(-1).slice(1)
}

// Value noise on a lattice of the given size, smoothly interpolated; a loop
// joins its right edge to its left, so a repeated field has no seam.
function noise(rnd, size, loop) {
  const g = Array.from({ length: (size + 2) ** 2 }, rnd)
  return (x, y) => {
    x = ((x % size) + size) % size; y = ((y % size) + size) % size
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = fade(x - x0), fy = fade(y - y0)
    const at = (i, j) => g[j * (size + 2) + (loop ? i % size : i)]
    const a = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx
    const b = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx
    return a * (1 - fy) + b * fy
  }
}

// Fractal noise: three octaves of a lattice, each half the weight of the last.
function fbm(nz, x, y, f) {
  let s = 0, w = 0.5
  for (let k = 0; k < 3; k++) { s += w * nz(x * f, y * f); f *= 2; w /= 2 }
  return s / 0.875
}

// Steps from each cell to the nearest cell not of the given kind (two passes, chamfer).
function distance(mask, cols, rows, kind) {
  const d = new Float32Array(cols * rows)
  for (let i = 0; i < d.length; i++) d[i] = mask[i] === kind ? 1e9 : 0
  const pass = (x, y, dx, dy, w) => {
    const xx = x + dx, yy = y + dy
    if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) return
    const i = y * cols + x, j = yy * cols + xx
    if (d[j] + w < d[i]) d[i] = d[j] + w
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    pass(x, y, -1, 0, 1); pass(x, y, 0, -1, 1); pass(x, y, -1, -1, 1.4); pass(x, y, 1, -1, 1.4)
  }
  for (let y = rows - 1; y >= 0; y--) for (let x = cols - 1; x >= 0; x--) {
    pass(x, y, 1, 0, 1); pass(x, y, 0, 1, 1); pass(x, y, 1, 1, 1.4); pass(x, y, -1, 1, 1.4)
  }
  return d
}

function quantile(a, q) {
  const s = Float32Array.from(a).sort()
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]
}

const fade = t => t * t * (3 - 2 * t)
const smooth = (a, b, t) => fade(Math.max(0, Math.min(1, (t - a) / (b - a))))

function lap(a, x, y, cols, rows, wrap) {
  const c = a[y * cols + x], row = y * cols
  const l = x > 0 ? a[row + x - 1] : wrap ? a[row + cols - 1] : c
  const r = x < cols - 1 ? a[row + x + 1] : wrap ? a[row] : c
  const t = y > 0 ? a[(y - 1) * cols + x] : c, b = y < rows - 1 ? a[(y + 1) * cols + x] : c
  return l + r + t + b - 4 * c
}

function sample(h, cols, rows, x, y) {
  const x0 = Math.max(0, Math.min(cols - 1, Math.floor(x))), y0 = Math.max(0, Math.min(rows - 1, Math.floor(y)))
  const x1 = Math.min(x0 + 1, cols - 1), y1 = Math.min(y0 + 1, rows - 1)
  const fx = x - x0, fy = y - y0
  const a = h[y0 * cols + x0] * (1 - fx) + h[y0 * cols + x1] * fx
  const b = h[y1 * cols + x0] * (1 - fx) + h[y1 * cols + x1] * fx
  return a * (1 - fy) + b * fy
}

// --- ridges.js
// Cut the land into stacked rows. Each row's land is a silhouette, its top
// the skyline, with strata laid over it: the skyline shifted down a band at a
// time, so the colours run parallel to the mountain's outline. Below the
// shore, shallows are low ridges in the water's colours.
const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

// The frames the panel's Size offers, in the picture's pixels; drawn at four times that.
const FRAMES = {
  share: { label: 'Share image, 1200 × 630', w: 1200, h: 630 },
  page: { label: 'Page, 800 × 1000', w: 800, h: 1000 },
  hero: { label: 'Hero, 1600 × 800', w: 1600, h: 800 },
  wide: { label: 'Wide hero, 2400 × 900', w: 2400, h: 900 },
}

function ridges(field, { shallows = 3, band = 20, lift = 260, slope = 0.75, reach = 0.3, rows = GRID.height / GRID.pitch, frame = FRAMES.share, palette }) {
  const { step } = GRID
  const width = frame.w * 4, height = frame.h * 4
  // Rows count down a Share frame's height; a taller frame has more of them, as dense.
  const pitch = GRID.height / rows
  const cols = Math.floor(width / step)
  const marks = [], swell = []
  let row = 0
  // Baselines sit half a pitch off the grid, and each swell line a quarter pitch
  // above its row, as the oracle's do.
  for (let y = pitch * 2.5; y < height - pitch; y += pitch, row++) {
    const base = Math.round(y)
    const hs = [], sea = []
    for (let c = 0; c <= cols; c++) { hs.push(field.at(c / cols, y / height)); sea.push(field.sea(c / cols, y / height)) }
    const wet = runs(sea, reach)
    if (wet.length) swell.push({ y: Math.round(y - pitch / 4), x0: wet[0][0] * step, x1: wet.at(-1)[1] * step })
    for (let k = 0; k < shallows; k++) {
      for (const [a, b] of runs(hs, -1 + (k + 1) / (shallows + 1))) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) top.push([c * step, base - (c === a || c === b ? 0 : Math.round(8 + 1.5 * k))])
        marks.push({ y: base, top, fill: palette.water[k % palette.water.length], water: true })
      }
    }
    // The skyline: the land's height, no steeper than the slope allows, so
    // land that rises fast inland draws as peaks.
    const sky = hs.map(h => Math.max(0, h) ** 1.6 * lift)
    for (let c = 1; c < sky.length; c++) sky[c] = Math.min(sky[c], sky[c - 1] + slope * step)
    for (let c = sky.length - 2; c >= 0; c--) sky[c] = Math.min(sky[c], sky[c + 1] + slope * step)
    const land = sky.map((s, c) => (hs[c] > 0 ? Math.max(4, s) : 0))
    // Strata thicken and thin along the row, so their bands wander as the
    // oracle's do instead of lining up as chevrons.
    const thick = wobble(row, cols)
    for (let k = 0; ; k++) {
      const top = land.map((s, c) => s - k * band * thick[c])
      const found = runs(top, k ? 2 : 0)
      if (!found.length) break
      for (const [a, b] of found) {
        if (b - a < 1) continue
        const place = field.place((a + b) / 2 / cols, y / height)
        const pts = []
        for (let c = a; c <= b; c++) pts.push([c * step, base - (c === a || c === b ? 0 : Math.round(top[c]))])
        let peak = 0
        for (let c = a; c <= b; c++) peak = Math.max(peak, top[c])
        marks.push({ y: base, top: pts, fill: palette.land(place, peak / lift, row) })
      }
    }
  }
  return { marks, swell, pitch, frame }
}

function runs(hs, at) {
  const out = []
  let start = -1
  hs.forEach((h, i) => {
    if (h > at && start < 0) start = i
    if ((h <= at || i === hs.length - 1) && start >= 0) { out.push([start, h > at ? i : i - 1]); start = -1 }
  })
  return out
}

// A smooth wander between 0.45 and 1.55 along a row, its own for each row.
function wobble(row, cols) {
  const knots = Array.from({ length: Math.ceil(cols / 24) + 2 }, (_, i) => {
    const h = Math.imul((row + 1) * 374761393 + i * 668265263, 1274126177) >>> 0
    return 0.45 + 1.1 * (h / 4294967296)
  })
  return Array.from({ length: cols + 1 }, (_, c) => {
    const i = Math.floor(c / 24), f = (c % 24) / 24, t = f * f * (3 - 2 * f)
    return knots[i] * (1 - t) + knots[i + 1] * t
  })
}

// --- clouds.js
// Clouds over the peaks: white caps at one height above each row, cut in
// slices on the rows as the land is. A slice is drawn just after the row it
// floats over, so the land in front of that row covers it and the land behind
// does not: the cloud wraps the peak it sits on. Where clouds gather is a
// noise, weighed by how near the land below comes to the cloud's height
// (From peaks) and by how far they may leave the land (Spread).

// As the oracle hero draws them: a lip of 3, a rim of about 17 reached over
// two columns, the heart rising up to 55 on the biggest; the cloud's height
// above its row is 186 at a Height of 260.
const CLOUD = { fill: '#e7e4e0', stroke: 1.44, lip: 3, rim: 17, tip: 16, height: 186 / 260 }

function clouds(drawn, o = {}) {
  const {
    clouds = 0.35, cloudSize = 0.3, heart = 0.42, tips = 0, peaks = 0.95, spread = 0,
    wind = 1, opacity = 1, shadow = 0, seed = 'hero', lift = 260,
  } = o
  // Below about a third, no cloud forms at all (as the real view, at its preset).
  const cover = Math.max(0, (clouds - 0.35) / 0.65)
  if (!cover) return []
  const { step } = GRID
  const width = (drawn.frame?.w ?? 1200) * 4, height = (drawn.frame?.h ?? 630) * 4
  const cols = Math.floor(width / step)
  const pitch = drawn.pitch ?? GRID.pitch
  const alt = Math.round(lift * CLOUD.height)
  const below = skylines(drawn.marks, cols, step)
  const field = cloudNoise(`${seed}/sky`)
  // A puff's size; a gale draws it out along the rows into a streak.
  const fy = 90 + 520 * cloudSize, fx = fy * (1 + 2.5 * wind)
  const bar = 0.12 + 0.75 * (1 - cover)
  const fill = 0.12 + 0.88 * opacity
  const out = []
  for (let y = pitch * 2.5; y < height - pitch + alt; y += pitch) {
    const base = Math.round(y), at = base - alt
    if (at < pitch) continue
    const sky = below.get(base)
    const d = new Float32Array(cols + 1)
    for (let c = 0; c <= cols; c++) {
      const s = sky ? sky[c] : 0
      const land = Math.min(1, s / 30)
      const near = Math.min(1, s / (alt * 0.7))
      const n = field(c * step / fx, at / fy)
      // Off the land, only the thick of the noise makes a puff.
      d[c] = Math.max(land * (1 - peaks + peaks * near) * (0.4 + 0.6 * n), spread * n ** 6)
    }
    for (const [a, b] of cloudRuns(d, bar)) {
      if (b - a < 2) continue
      const top = []
      for (let c = a; c <= b; c++) {
        const e = Math.min(c - a, b - c) * step
        const ramp = Math.sin(Math.min(1, e / (CLOUD.tip * (1 - tips) + 1e-6)) * Math.PI / 2)
        const swell = heart * 85 * Math.min(1, (d[c] - bar) / (1 - bar)) ** 2
        const h = c === a || c === b ? CLOUD.lip + tips * (CLOUD.rim + swell) : CLOUD.lip + (CLOUD.rim + swell) * ramp
        top.push([c * step, at - Math.round(Math.max(CLOUD.lip, h))])
      }
      if (shadow > 0) {
        const drop = Math.round(pitch / 2)
        out.push({ y: at + drop, depth: base, top: top.map(([x, py]) => [x, py + drop]), fill: '#0b0a0a', opacity: 0.3 * shadow, shade: true })
      }
      out.push({ y: at, depth: base, top, fill: CLOUD.fill, opacity: fill, cloud: true })
    }
  }
  return out
}

// Each row's skyline from its land marks: how high land stands over each column.
function skylines(marks, cols, step) {
  const rows = new Map()
  for (const m of marks) {
    if (m.water) continue
    let s = rows.get(m.y)
    if (!s) rows.set(m.y, s = new Float32Array(cols + 1))
    for (const [x, y] of m.top) {
      const c = Math.round(x / step)
      if (m.y - y > s[c]) s[c] = m.y - y
    }
  }
  return rows
}

function cloudRuns(d, at) {
  const out = []
  let start = -1
  for (let i = 0; i < d.length; i++) {
    if (d[i] > at && start < 0) start = i
    if ((d[i] <= at || i === d.length - 1) && start >= 0) { out.push([start, d[i] > at ? i : i - 1]); start = -1 }
  }
  return out
}

// Two octaves of value noise on a seeded lattice, stretched to fill 0..1.
function cloudNoise(seed) {
  const rand = random(seed)
  const N = 256, cells = Float32Array.from({ length: N * N }, rand)
  const at = (i, j) => cells[(((j % N) + N) % N) * N + (((i % N) + N) % N)]
  const ease = t => t * t * (3 - 2 * t)
  const one = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j)
    const top = at(i, j) * (1 - u) + at(i + 1, j) * u
    const bot = at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u
    return top * (1 - v) + bot * v
  }
  return (x, y) => {
    const n = (one(x, y) * 3 + one(x * 2.3 + 17, y * 2.3 + 5)) / 4
    const t = Math.max(0, Math.min(1, (n - 0.2) / 0.6))
    return t * t * (3 - 2 * t)
  }
}

// --- title.js
// The name set in the land: Georgia outlines, capitals spaced a third of the
// size (The ridges kit), placed in the frame; its box is what the land clears.
function title(face, text, { width = 1200, height = 630, size = 86, track = 0.26, capitals = true, position = 'centre' } = {}) {
  size = +size; track = +track
  const words = capitals ? text.toUpperCase() : text
  const probe = face.line(words, { size, track })
  const cap = size * 0.69
  const x = position === 'lower left' ? width * 0.07 : (width - probe.width) / 2
  const base = position === 'centre' ? height * 0.49 + cap / 2 : height * 0.86
  const { d } = face.line(words, { x, y: base, size, track })
  return { d, box: { x0: x, x1: x + probe.width, y0: base - cap, y1: base }, size }
}

// --- palette.js
// The palettes the real Ridges offers, read off its panel: each palette's
// swatches sampled from a screenshot (2 Nov 2026, so within a few units of the
// real values), in the panel's order, under the group the select puts it in.
// Each swatch list runs light, dark, then the photo's colours.
const ROWS = {
  'Canada': [
    ['Haida Gwaii', ['#e7e4df', '#0a0a0a', '#2e3f1d', '#4c4a39', '#446026', '#637d34', '#b26642', '#8f8f7c', '#85a03b', '#e4609c', '#bbad8b', '#a8c141']],
    ['Arctic Archipelago', ['#fef9f3', '#231f1c', '#393030', '#59442f', '#6b5a52', '#6c5a9e', '#7e6d68', '#928484', '#e86a1b', '#a09a9c', '#e56ddd', '#ddc27b', '#d0cee1']],
    ['Broken Group', ['#fcf7f1', '#0d0908', '#262b17', '#3a4317', '#57544d', '#668234', '#767a83', '#88a549', '#f47268', '#f09523', '#abafb8', '#b6d170', '#d4dde7']],
    ['Thirty Thousand Islands', ['#eae7e2', '#040605', '#070c08', '#161d15', '#3a403e', '#465224', '#606760', '#66712d', '#c46a1b', '#909382', '#ea6bcb', '#a4aaaa', '#dcba41', '#d5d9d8']],
    ['Thousand Islands', ['#e4e5e0', '#010101', '#0d140c', '#20271f', '#424c31', '#506159', '#b8344e', '#6b7e78', '#6c863c', '#8d9d9b', '#8ab043', '#b9bbb1']],
    ['Magdalen Islands', ['#f1ece6', '#0b090a', '#3f392b', '#56503d', '#746237', '#6c716b', '#817842', '#988a68', '#e255c0', '#e18860', '#c2a690', '#c7d8e0']],
    ['Mahone Bay', ['#efece7', '#1e201f', '#2a2b19', '#605a46', '#9a3314', '#6c5291', '#6b7c20', '#6f7374', '#d75659', '#999d2e', '#9a9a90', '#d578bb', '#c8c054', '#b9bfbd']],
  ],
  'Elsewhere': [
    ['Faroe', ['#f9f4f0', '#0f1014', '#25292c', '#194187', '#61654c', '#3872c5', '#888578', '#7aaa3d', '#999ca1', '#c2b781', '#cccfd8']],
    ['Galápagos', ['#e9e4de', '#0b090a', '#410c05', '#34302d', '#4d443d', '#92331e', '#7d746c', '#127ccf', '#9d9183', '#53a5e2', '#96c4ea']],
    ['Raja Ampat', ['#e5e4df', '#0f1110', '#393b2d', '#184967', '#545742', '#0a68b0', '#b13f2f', '#29804d', '#7a7454', '#8d9387', '#5dc37a']],
    ['Cyclades', ['#ebe3d6', '#222023', '#6f1f3c', '#0f4977', '#6c5d4a', '#3772b0', '#c16c48', '#6c9bca', '#b39981', '#c9b9a7', '#8dd0ff']],
    ['Svalbard', ['#e6ebe4', '#1a100c', '#614a33', '#46516f', '#55698c', '#836e57', '#71829c', '#9498a4', '#bb9a6d', '#d8b78d', '#c8d2db']],
    ['Maldives', ['#e7e4dd', '#000000', '#151908', '#0c3b81', '#404646', '#3f6168', '#517f83', '#448ecd', '#7c9ba0', '#50b2e9', '#b5b9ab']],
    ["Hawai'i", ['#fcf7f1', '#0b0c0e', '#1f262e', '#4e3729', '#565c2c', '#89422a', '#be5f41', '#3593c6', '#98a869', '#c2d4d8', '#efe062']],
  ],
  'Canada, set aside': [
    ['Gulf Islands', ['#e8e5e0', '#151610', '#3d3b26', '#504d46', '#655a2d', '#615d54', '#806f37', '#7b64b3', '#80786d', '#b57e2b', '#9e968a', '#bab55f', '#bfc2cb']],
    ['Mingan Archipelago', ['#f3e9e0', '#1b1714', '#3f2f1f', '#574134', '#6b5447', '#796f66', '#747b2e', '#8c847a', '#b29064', '#c675c2', '#c3ac9a', '#d3d5e4']],
    ['Fundy Isles', ['#faf1ec', '#131311', '#3a382b', '#47493a', '#535a51', '#7a7c7b', '#8e8c87', '#f07844', '#a5a299', '#b8b4ad', '#cbc8bf', '#cedfe9']],
    ['Discovery Islands', ['#f4efe9', '#0d0f0e', '#2d2d25', '#3e3b2c', '#4b4831', '#5d5442', '#74634a', '#847455', '#7b8c96', '#9c8d72', '#b1b6b4', '#9fd682']],
    ['Great Slave Lake, East Arm', ['#f4efeb', '#1e201d', '#424323', '#4f512b', '#55584d', '#5d5f38', '#6e6e44', '#817e6c', '#989c9b', '#b1bac4', '#dabf4d', '#d2dfea']],
    ['Belcher Islands', ['#f7f2ec', '#131416', '#2f3032', '#454543', '#5f5e5a', '#72716c', '#bf5351', '#85847e', '#908d84', '#9c988f', '#a8a598', '#c6c6bc', '#e3da41']],
    ['Lake of the Woods', ['#f9f6f1', '#221a17', '#48494e', '#556066', '#5f7175', '#70888a', '#a29371', '#839d9e', '#93b6b7', '#f9df44']],
    ['Lake Superior islands', ['#f0ebe5', '#171914', '#3d4335', '#524f4b', '#5c5d2b', '#686a67', '#7f7b40', '#908b80', '#baafa3', '#c2c2c0', '#d4d3cf']],
    ['Notre Dame Bay', ['#fef9f3', '#090907', '#36332e', '#4a453f', '#5d5752', '#716962', '#cc4c4c', '#83807b', '#939393', '#a5a5a7', '#cda94c', '#b7bbbe', '#e7e6e2']],
  ],
  'By hand': [
    ['Faroe, by hand', ['#e8e0d3', '#24282b', '#4e6c54', '#94a88b', '#2f3a40', '#5f8094', '#b8c4ca', '#b35438', '#d57990', '#f0ece0', '#8c6949']],
    ['Galápagos, by hand', ['#eddfc4', '#292420', '#3b3a37', '#cb512c', '#e2b03c', '#3f8f8c', '#6f7d40', '#a8ad6a', '#db8f67', '#f7eddb', '#2e5f7d']],
    ['Raja Ampat, by hand', ['#e6e7df', '#14252d', '#307a5b', '#80b38a', '#2cb3a5', '#205f8a', '#f3c14c', '#e66f50', '#d9487a', '#f08a3e', '#f9f3e5']],
    ['Haida Gwaii, by hand', ['#e6ded3', '#1a2521', '#3c5c44', '#7c9577', '#8c4b32', '#d7a039', '#4c3355', '#6f8f98', '#cac1b0', '#2d3a40', '#b85a36']],
  ],
}
const PALETTES = Object.entries(ROWS).flatMap(([group, rows]) => rows.map(([name, swatches]) => ({ name, group, swatches })))

// The shallows keep their own blues, whatever the palette.
const WATER = ['#1781d7', '#5d99c7', '#9cc4df']
const GROUNDS = { 'Neutral dark': '#161614', Paper: '#f6f5f2' }

// What colours a picture: one palette for each place, the chosen palette the
// first place's and the rest drawn by the seed from the archipelagos the
// places are named for (every palette but those made by hand).
function colours({ palette = 'Haida Gwaii', swatches = null, photos = true, richness = 1, ground = 'Neutral dark', seed = 'hero', places = 7 } = {}) {
  const chosen = PALETTES.find(p => p.name === palette) ?? PALETTES[0]
  // The rest drawn from a list that does not depend on the chosen one, so
  // choosing a palette recolours only the first place.
  const others = PALETTES.filter(p => p.group !== 'By hand')
  let h = 2166136261
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const picked = [chosen]
  for (let i = 1; i < places; i++) {
    h = Math.imul(h ^ i, 2246822519) >>> 0
    picked.push(others.splice(h % others.length, 1)[0] ?? chosen)
  }
  // Each palette's colours go up the land dark at the shore to light at the
  // summit. As in the photos, each takes a share of the height as a photo
  // gives it room: muted colours wide, bright ones a thin seam. Off, the
  // swatches as set share the height evenly.
  const lists = picked.map((p, i) => {
    const up = ((i === 0 && swatches) || p.swatches).map(c => rich(c, richness)).sort((a, b) => luma(a) - luma(b))
    const share = up.map(c => (photos ? (1 - chroma(c)) ** SHARE : 1))
    let sum = 0
    const edges = share.map(w => (sum += w))
    return { colours: up, edges: edges.map(e => e / sum) }
  })
  const back = ground === 'From palette' ? deepest(chosen.swatches) : GROUNDS[ground] ?? GROUNDS['Neutral dark']
  return {
    water: WATER,
    ground: scheme(back),
    // A stratum's colour: t its height, 0 at the shore to 1 at the tallest,
    // nudged a little row by row so bands do not line up like a flag.
    land(place, t, row) {
      const { colours, edges } = lists[place % lists.length]
      const shift = ((row * 2654435761) >>> 0) % 2
      const h = Math.min(1, Math.max(0, t + (shift - 0.5) * JITTER)) ** RISE
      return colours[edges.findIndex(e => e >= h)]
    },
  }
}

// The ground, and the swell and name drawn on it, the name dark on a light ground.
function scheme(ground) {
  const light = luma(ground) > 0.5
  return light
    ? { ground, swell: 'rgba(11,10,10,0.18)', name: '#0b0a0a' }
    : { ground, swell: 'rgba(231,228,224,0.30)', name: '#e7e4e0' }
}

// The palette's darkest colour, deepened, as a ground.
function deepest(sw) {
  const [r, g, b] = rgb(sw.slice(2).reduce((a, c) => (luma(c) < luma(a) ? c : a)))
  return hex([r * 0.45, g * 0.45, b * 0.45])
}

// Richness: saturation scaled about each colour's own grey, kept in range.
function rich(c, k) {
  if (k === 1) return c
  const v = rgb(c), y = 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]
  return hex(v.map(x => y + (x - y) * k))
}

// How strongly a muted colour widens its share, and how the height is lifted
// before it is read (both set against the oracle hero's colour measures).
const SHARE = 2
const RISE = 0.6
const JITTER = 0.1
const chroma = c => { const v = rgb(c); return (Math.max(...v) - Math.min(...v)) / 255 }
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')
function luma(c) { const [r, g, b] = rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 }

// --- picture.js
// One picture: the name set first, the land cleared round it, then cut into rows.
// Every dial is an option here, under the name the panel gives it.

function picture(face, o = {}) {
  const { seed = 'hero', text = 'Archipelago', clear = 0.06 } = o
  const frame = FRAMES[o.frame] ?? FRAMES.share
  const { w, h } = frame
  const name = text ? title(face, text, { size: o.size, track: o.track, width: w, height: h }) : null
  const box = name && { x0: name.box.x0 / w, x1: name.box.x1 / w, y0: name.box.y0 / h, y1: name.box.y1 / h, margin: clear }
  // Seeded with a letter: its outline set at the frame's middle, its em the
  // Letter size's share of the frame's height.
  const ch = o.seedLetter && String(o.letter ?? 'A').trim()[0]?.toUpperCase()
  const em = Math.min(h, w * 0.6) * (o.letterSize ?? 0.8)
  const letter = ch && { d: face.line(ch, { x: w / 2 - face.line(ch, { size: em }).width / 2, y: h / 2 + em * 0.69 / 2, size: em }).d, strength: o.letterStrength ?? 0.65 }
  const field = land({ seed, clearing: box, land: o.land, archipelagos: o.archipelagos, warp: o.warp, edges: o.edges, grain: o.grain,
    mode: o.mode, pattern: o.pattern, variety: o.variety, noise: o.noise, islands: o.islands, slopeVariety: o.slopeVariety,
    peaks: o.peaks, rugged: o.rugged, relief: o.relief, foothills: o.foothills, repeat: o.repeat, hierarchy: o.hierarchy, age: o.age, letter, frame,
    rows: Math.round(240 * h / w) })
  const palette = colours({ palette: o.palette, swatches: o.swatches, photos: o.photos, richness: o.richness, ground: o.ground, seed, places: field.places })
  const drawn = ridges(field, { palette, lift: o.lift, slope: o.slope, band: o.band, shallows: o.shallows, rows: o.rows, frame })
  drawn.clouds = clouds(drawn, { seed, lift: o.lift, clouds: o.clouds, cloudSize: o.cloudSize, heart: o.heart, tips: o.tips,
    peaks: o.fromPeaks, spread: o.spread, wind: o.wind, opacity: o.opacity, shadow: o.shadow })
  return { drawn, name, weight: o.weight ?? 1.6, ground: palette.ground }
}

// --- paint.js
// Paint a picture on a 2D canvas, as svg.js writes it: the ground, then rows
// of swell and ridges at a quarter scale, then the name's scan lines.

const SCHEMES = {
  dark: { ground: '#161614', swell: 'rgba(231,228,224,0.30)', name: '#e7e4e0' },
  paper: { ground: '#f6f5f2', swell: 'rgba(11,10,10,0.18)', name: '#0b0a0a' },
}

function paint(ctx, { drawn, name, weight = 1.6, ground }, scheme, { x = 0, y = 0, scale = 1 } = {}) {
  const g = ground ?? SCHEMES[scheme]
  const w = drawn.frame?.w ?? GRID.width / 4, h = drawn.frame?.h ?? GRID.height / 4
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = g.ground
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.scale(0.25, 0.25)
  ctx.lineJoin = ctx.lineCap = 'round'
  const rows = new Map()
  for (const s of drawn.swell) rows.set(s.y + 0.5, [{ swell: s }])
  for (const m of drawn.marks) {
    if (!rows.has(m.y)) rows.set(m.y, [])
    rows.get(m.y).push(m)
  }
  for (const m of drawn.clouds ?? []) {
    const key = m.depth + 0.75
    if (!rows.has(key)) rows.set(key, [])
    rows.get(key).push(m)
  }
  for (const key of [...rows.keys()].sort((a, b) => a - b)) {
    for (const m of rows.get(key)) {
      ctx.beginPath()
      if (m.swell) {
        ctx.moveTo(m.swell.x0, m.swell.y)
        ctx.lineTo(m.swell.x1, m.swell.y)
        ctx.strokeStyle = g.swell
        ctx.lineWidth = 2.4
        ctx.stroke()
        continue
      }
      ctx.moveTo(m.top[0][0], m.y)
      for (const [px, py] of m.top) ctx.lineTo(px, py)
      ctx.lineTo(m.top.at(-1)[0], m.y)
      ctx.closePath()
      ctx.fillStyle = m.fill
      ctx.globalAlpha = m.opacity ?? 1
      ctx.fill()
      if (m.shade) { ctx.globalAlpha = 1; continue }
      ctx.strokeStyle = '#0b0a0a'
      ctx.lineWidth = m.cloud ? 1.44 : m.water ? 1.2 : 2.4
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }
  ctx.restore()
  if (name) {
    ctx.save()
    ctx.clip(new Path2D(name.d))
    ctx.strokeStyle = g.name
    ctx.lineWidth = weight
    ctx.beginPath()
    const pitch = (drawn.pitch ?? GRID.pitch) / 4
    for (let ly = Math.floor(name.box.y0 / pitch) * pitch; ly <= name.box.y1 + 1; ly += pitch) {
      ctx.moveTo(name.box.x0 - 4, ly)
      ctx.lineTo(name.box.x1 + 4, ly)
    }
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

// --- dials.js

// The dials, as data: the sections and controls of the panel, each named as the
// real Ridges' panel names it, with its range and the words at its two ends.
// Only controls that change the picture are here (Alex, 2 Nov: leave the rest out).
// The presets, as the kit names the pieces (The ridges kit, e_nqyqgrsb): each a
// set of dial values over the defaults. Share is the defaults themselves.
const PRESETS = {
  share: {},
  hero: { frame: 'hero', seed: 'hero-1600' },
  masthead: { frame: 'wide', seed: 'masthead', size: 70 },
  emblem: { frame: 'page', text: '', seedLetter: true, letter: 'A', letterSize: 0.9, letterStrength: 0.85, palette: 'Arctic Archipelago' },
}

const DIALS = [
  { section: 'Presets', open: true, items: [
    { key: 'preset', label: 'Preset', kind: 'select', value: 'share', presets: PRESETS,
      options: [['share', 'Share'], ['hero', 'Hero'], ['masthead', 'Masthead'], ['emblem', 'Emblem']] },
  ] },
  // Palette: a palette's swatches are the picture's colours unless As in the
  // photos is on, so they are shown only while it is off.
  { section: 'Palette', items: [
    { key: 'palette', label: 'Palette', kind: 'palette', value: 'Haida Gwaii' },
    { key: 'swatches', label: 'Swatches', kind: 'swatches', value: null, when: v => !v.photos },
    { key: 'ground', label: 'Background', kind: 'choice', options: ['Neutral dark', 'Paper', 'From palette'], value: 'Neutral dark' },
    { key: 'richness', label: 'Richness', min: 0, max: 3, value: 1, shown: v => '×' + v.toFixed(2) },
    { key: 'photos', label: 'As in the photos', kind: 'check', value: true },
  ] },
  { section: 'Frame', open: true, items: [
    { key: 'frame', label: 'Size', kind: 'select', value: 'share', options: [
      ['share', 'Share image, 1200 × 630'], ['page', 'Page, 800 × 1000'], ['hero', 'Hero, 1600 × 800'], ['wide', 'Wide hero, 2400 × 900']] },
    { key: 'text', label: 'Name', kind: 'text', value: 'Archipelago' },
    { key: 'size', label: 'Name size', min: 40, max: 160, step: 1, value: 86, ends: 'small · large' },
    { key: 'clear', label: 'Clearing', min: 0, max: 0.15, value: 0.06, ends: 'none · wide' },
    { key: 'track', label: 'Spacing', min: 0, max: 0.6, value: 0.26, ends: 'none · wide' },
    { key: 'weight', label: 'Line weight', min: 0.6, max: 3.2, value: 1.6, ends: 'thin · thick' },
  ] },
  { section: 'Archipelagos', items: [
    { key: 'mode', label: 'Land', kind: 'select', value: 'diffusion', options: [
      ['noise', 'Land from noise: one field'], ['chains', 'Land from chains'],
      ['diffusion', 'Land from diffusion'], ['along', 'Diffusion along chains']] },
    { key: 'seedLetter', label: 'Seed with a letter', kind: 'check', value: false },
    { key: 'letter', label: 'Letter', kind: 'text', value: 'A', when: v => v.seedLetter },
    { key: 'letterSize', label: 'Letter size', min: 0.5, max: 1.1, value: 0.8, ends: 'small · full', when: v => v.seedLetter },
    { key: 'letterStrength', label: 'Letter strength', min: 0, max: 1, value: 0.65, ends: 'hint · clear', when: v => v.seedLetter },
    { key: 'pattern', label: 'Pattern', min: 0, max: 1, value: 0.7, ends: 'spots · worms · coral', when: grown },
    { key: 'grain', label: 'Scale', min: 1.2, max: 3.6, value: 2.1, ends: 'fine · broad', when: grown },
    { key: 'variety', label: 'Variety', min: 0, max: 1, value: 0.25, ends: 'one · many', when: grown },
    { key: 'warp', label: 'Warp', min: 0, max: 2, value: 0.5, ends: 'calm · wild', when: grown },
    { key: 'noise', label: 'Noise', min: 0, max: 1, value: 0.2, ends: 'pure · mixed', when: grown },
    { key: 'archipelagos', label: 'Archipelagos', min: 1, max: 24, step: 1, value: 7, when: v => v.mode !== 'noise' },
  ] },
  { section: 'Land', items: [
    { key: 'land', label: 'Land', min: 0.08, max: 0.8, value: 0.3, ends: 'sea · land' },
    { key: 'islands', label: 'Islands', min: 0, max: 1, value: 0, ends: 'few, large · many, small' },
    { key: 'lift', label: 'Height', min: 40, max: 520, value: 260, ends: 'low · tall' },
    { key: 'slope', label: 'Max slope', min: 0.25, max: 5, value: 0.75 },
    { key: 'slopeVariety', label: 'Slope variety', min: 0, max: 1, value: 0.3, ends: 'steady · varied' },
    { key: 'peaks', label: 'Peaks', min: 0, max: 1, value: 0, ends: 'bands · summits' },
    { key: 'rugged', label: 'Rugged', min: 0, max: 1, value: 0.8, ends: 'hills · peaks' },
  ] },
  { section: 'Terraces', items: [
    { key: 'band', label: 'Step', min: 6, max: 60, value: 20, ends: 'fine · coarse' },
  ] },
  { section: 'Rows', items: [
    { key: 'rows', label: 'Rows', min: 30, max: 240, step: 1, value: 2520 / (64 / 3), shown: v => Math.round(v) },
  ] },
  { section: 'Sky', items: [
    { key: 'clouds', label: 'Clouds', min: 0, max: 1, value: 0.35, ends: 'none · overcast' },
    { key: 'cloudSize', label: 'Cloud size', min: 0, max: 1, value: 0.3, ends: 'small · large' },
    { key: 'heart', label: 'Billow at heart', min: 0, max: 1, value: 0.42, ends: 'flat · towering' },
    { key: 'tips', label: 'Billow at tips', min: 0, max: 1, value: 0, ends: 'small · blunt' },
    { key: 'fromPeaks', label: 'From peaks', min: 0, max: 1, value: 0.95, ends: 'spread · mountains' },
    { key: 'spread', label: 'Spread', min: 0, max: 1, value: 0, ends: 'peaks · sky' },
    { key: 'wind', label: 'Wind', min: 0, max: 1, value: 1, ends: 'still · gale' },
    { key: 'opacity', label: 'Opacity', min: 0, max: 1, value: 1, ends: 'veil · solid' },
    { key: 'shadow', label: 'Shadow', min: 0, max: 1, value: 0, ends: 'none · dark' },
  ] },
  { section: 'Geography', items: [
    { key: 'hierarchy', label: 'Hierarchy', min: 0, max: 1, value: 0, ends: 'even · few large', when: v => v.mode === 'chains' },
    { key: 'age', label: 'Age', min: 0, max: 1, value: 0, ends: 'none · strong', when: v => v.mode === 'chains' },
    { key: 'relief', label: 'Relief', min: 0, max: 1, value: 1, ends: 'even · varied' },
    { key: 'shallows', label: 'Shallows', min: 0, max: 5, step: 1, value: 3, ends: 'none · many' },
    { key: 'edges', label: 'Edges', min: 0, max: 1, value: 0.35, ends: 'narrow · wide' },
    { key: 'foothills', label: 'Foothills', min: 0, max: 1, value: 0.5, ends: 'none · many' },
    { key: 'repeat', label: 'Repeat left to right', kind: 'check', value: false },
    { key: 'seed', label: 'Reseed', kind: 'button', value: 'hero' },
  ] },
]

// The dials a grown pattern has: not in "one field" or "from chains".
function grown(v) { return v.mode === 'diffusion' || v.mode === 'along' }

function defaults() {
  const out = {}
  for (const s of DIALS) for (const d of s.items) out[d.key] = d.value
  return out
}

const ROW = { head: 30, slider: 44, text: 52, button: 34, check: 28, top: 48, pad: 16 }

// The panel: paints itself at the left of the canvas and says what is under a point.
function panel(values, colours, width = 248) {
  const open = new Set(DIALS.filter(s => s.open).map(s => s.section))
  let hits = []
  // The panel scrolls when its open sections run past the canvas's foot:
  // hits are kept where they are drawn on the panel, before the scroll.
  let scroll = 0, tall = 0, seen = 0
  const clamp = () => { scroll = Math.max(0, Math.min(scroll, tall - seen)) }
  return {
    width,
    toggle(section) { open.has(section) ? open.delete(section) : open.add(section) },
    hit(x, y) { return x < width ? hits.find(h => x >= h.x0 && x <= h.x1 && y + scroll >= h.y0 && y + scroll <= h.y1) : undefined },
    // Scrolls by the wheel's delta, and says whether the panel moved.
    scrollBy(dy) { const was = scroll; scroll += dy; clamp(); return scroll !== was },
    // The text fields the page should lay over the canvas: one per open text dial
    // wholly in sight, where it is on the canvas.
    fields() {
      return hits.filter(h => h.dial?.kind === 'text' && h.y0 - scroll >= 0 && h.y1 - scroll <= seen)
        .map(h => ({ ...h, y0: h.y0 - scroll, y1: h.y1 - scroll }))
    },
    paint(ctx, height) {
      const c = colours
      hits = []
      seen = height
      ctx.save()
      ctx.fillStyle = c.panel
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = c.line
      ctx.fillRect(width - 1, 0, 1, height)
      ctx.beginPath()
      ctx.rect(0, 0, width - 1, height)
      ctx.clip()
      ctx.translate(0, -scroll)
      ctx.textBaseline = 'middle'
      ctx.fillStyle = c.text
      ctx.font = '600 15px system-ui, sans-serif'
      ctx.fillText('Ridges, rebuilt', ROW.pad, 26)
      let y = ROW.top
      for (const s of DIALS) {
        const isOpen = open.has(s.section)
        ctx.fillStyle = c.muted
        ctx.font = '600 11px system-ui, sans-serif'
        ctx.fillText(`${isOpen ? '▾' : '▸'}  ${spaced(s.section)}`, ROW.pad, y + ROW.head / 2)
        hits.push({ x0: 0, x1: width, y0: y, y1: y + ROW.head, section: s.section })
        y += ROW.head
        if (!isOpen) continue
        for (const d of s.items) if (!d.when || d.when(values)) y = (PICKS[d.kind] ?? item)(ctx, d, values, c, y, width, hits)
        y += 6
      }
      ctx.restore()
      // What is open may have shrunk below the scroll: keep it in reach, and
      // show where the panel stands when it runs past the foot.
      tall = y + ROW.pad
      const was = scroll
      clamp()
      if (scroll !== was) return this.paint(ctx, height)
      if (tall > height) {
        ctx.fillStyle = c.muted
        ctx.fillRect(width - 4, (scroll / tall) * height, 3, (height / tall) * height)
      }
    },
  }
}

function item(ctx, d, values, c, y, width, hits) {
  const x0 = ROW.pad, x1 = width - ROW.pad
  if (d.kind === 'select') {
    // A select: its option in a box, stepping to the next with a click.
    ctx.strokeStyle = c.line
    ctx.strokeRect(x0 + 0.5, y + 4.5, x1 - x0 - 1, 24)
    ctx.fillStyle = c.text
    ctx.font = '12px system-ui, sans-serif'
    ctx.fillText(d.options.find(([v]) => v === values[d.key])?.[1] ?? '', x0 + 6, y + 17)
    ctx.textAlign = 'right'
    ctx.fillText('▾', x1 - 6, y + 17)
    ctx.textAlign = 'left'
    hits.push({ x0, x1, y0: y + 4, y1: y + 28, dial: d })
    return y + ROW.button
  }
  if (d.kind === 'check') {
    ctx.strokeStyle = c.muted
    ctx.strokeRect(x0 + 0.5, y + 7.5, 12, 12)
    if (values[d.key]) { ctx.fillStyle = c.accent; ctx.fillRect(x0 + 3, y + 10, 7, 7) }
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0 + 20, y + 14)
    hits.push({ x0, x1, y0: y + 2, y1: y + ROW.check - 2, dial: d })
    return y + ROW.check
  }
  if (d.kind === 'button') {
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0, y + ROW.button / 2)
    const w = ctx.measureText(d.label).width
    ctx.fillRect(x0, y + ROW.button / 2 + 9, w, 1)
    hits.push({ x0, x1: x0 + w, y0: y + 4, y1: y + ROW.button - 4, dial: d })
    return y + ROW.button
  }
  ctx.fillStyle = c.text
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(d.label, x0, y + 12)
  if (d.kind === 'text') {
    hits.push({ x0, x1, y0: y + 24, y1: y + 48, dial: d })
    return y + ROW.text
  }
  const v = values[d.key]
  ctx.fillStyle = c.muted
  ctx.font = '11px system-ui, sans-serif'
  const said = d.ends ?? (d.shown ? d.shown(v) : round(v))
  ctx.textAlign = 'right'
  ctx.fillText(d.ends ? `${d.shown ? d.shown(v) : round(v)}  ${said}` : String(said), x1, y + 12)
  ctx.textAlign = 'left'
  const ty = y + 30, t = (v - d.min) / (d.max - d.min)
  ctx.fillStyle = c.line
  ctx.fillRect(x0, ty - 1.5, x1 - x0, 3)
  ctx.fillStyle = c.accent
  ctx.fillRect(x0, ty - 1.5, (x1 - x0) * t, 3)
  ctx.beginPath()
  ctx.arc(x0 + (x1 - x0) * t, ty, 7, 0, 2 * Math.PI)
  ctx.fill()
  hits.push({ x0: x0 - 8, x1: x1 + 8, y0: ty - 12, y1: ty + 12, dial: d, track: [x0, x1] })
  return y + ROW.slider
}

// A click on a select or a checkbox: steps or flips its value, and says whether it did.
function press(hit, values) {
  const d = hit.dial
  if (d?.kind === 'check') values[d.key] = !values[d.key]
  else if (d?.kind === 'select') {
    const i = d.options.findIndex(([v]) => v === values[d.key])
    values[d.key] = d.options[(i + 1) % d.options.length][0]
    // A preset sets every dial: the defaults, then its own values.
    if (d.presets) Object.assign(values, defaults(), d.presets[values[d.key]], { [d.key]: values[d.key] })
  } else return false
  return true
}

// A value from a point along a slider's track, kept to its step.
function valueAt(hit, x) {
  const d = hit.dial, [x0, x1] = hit.track
  const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))
  const v = d.min + t * (d.max - d.min)
  return d.step ? Math.round(v / d.step) * d.step : v
}

const spaced = s => s.toUpperCase().split('').join(' ')
const round = v => (Math.abs(v) >= 10 ? Math.round(v) : +v.toFixed(2))

// The palette's own controls. Each hit carries what a click does to the values
// (act) and whether the picture must be made again (remake).
const PICKS = {
  // The palettes as a row you click through: left third back, the rest on.
  palette(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const at = Math.max(0, PALETTES.findIndex(p => p.name === values[d.key]))
    label(ctx, d.label, PALETTES[at].group, c, x0, x1, y)
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText('‹', x0, y + 36)
    ctx.textAlign = 'right'
    ctx.fillText('›', x1, y + 36)
    ctx.textAlign = 'left'
    ctx.fillText(fit(ctx, PALETTES[at].name, x1 - x0 - 36), x0 + 16, y + 36)
    const go = step => values => {
      values[d.key] = PALETTES[(at + step + PALETTES.length) % PALETTES.length].name
      values.swatches = null
      values.editing = null
    }
    const third = x0 + (x1 - x0) / 3
    hits.push({ x0, x1: third, y0: y + 24, y1: y + 48, act: go(-1), remake: true })
    hits.push({ x0: third, x1, y0: y + 24, y1: y + 48, act: go(1), remake: true })
    return y + ROW.text
  },
  // The swatches as squares; a click picks one to type its colour in.
  swatches(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const sw = values.swatches ?? PALETTES.find(p => p.name === values.palette)?.swatches ?? []
    label(ctx, d.label, '', c, x0, x1, y)
    const per = Math.floor((x1 - x0 + 4) / 24)
    sw.forEach((colour, i) => {
      const sx = x0 + (i % per) * 24, sy = y + 24 + Math.floor(i / per) * 24
      ctx.fillStyle = colour
      ctx.fillRect(sx, sy, 20, 20)
      if (values.editing === i) { ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.strokeRect(sx - 1.5, sy - 1.5, 23, 23) }
      hits.push({ x0: sx, x1: sx + 20, y0: sy, y1: sy + 20, act: v => { v.editing = v.editing === i ? null : i } })
    })
    y += 24 + Math.ceil(sw.length / per) * 24
    if (values.editing == null || !sw[values.editing]) return y + 4
    hits.push({ x0, x1, y0: y, y1: y + 24, dial: { key: `swatch${values.editing}`, kind: 'text', label: 'Swatch colour, as #rrggbb' }, value: sw[values.editing] })
    return y + 32
  },
  // A choice of a few words in a row, the chosen one underlined.
  choice(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad
    label(ctx, d.label, '', c, x0, width - ROW.pad, y)
    ctx.font = '12px system-ui, sans-serif'
    let x = x0
    for (const option of d.options) {
      const w = ctx.measureText(option).width
      const on = values[d.key] === option
      ctx.fillStyle = on ? c.text : c.muted
      ctx.fillText(option, x, y + 36)
      if (on) { ctx.fillStyle = c.accent; ctx.fillRect(x, y + 45, w, 2) }
      hits.push({ x0: x, x1: x + w, y0: y + 24, y1: y + 48, act: v => { v[d.key] = option }, remake: true })
      x += w + 14
    }
    return y + ROW.text
  },
  check(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad
    ctx.strokeStyle = c.muted
    ctx.lineWidth = 1
    ctx.strokeRect(x0 + 0.5, y + 5.5, 13, 13)
    if (values[d.key]) { ctx.fillStyle = c.accent; ctx.fillRect(x0 + 3, y + 8, 8, 8) }
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0 + 22, y + 12)
    hits.push({ x0, x1: width - ROW.pad, y0: y, y1: y + 24, act: v => { v[d.key] = !v[d.key]; v.editing = null }, remake: true })
    return y + 30
  },
}

function label(ctx, text, said, c, x0, x1, y) {
  ctx.fillStyle = c.text
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(text, x0, y + 12)
  if (!said) return
  ctx.fillStyle = c.muted
  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(said, x1, y + 12)
  ctx.textAlign = 'left'
}

function fit(ctx, text, room) {
  if (ctx.measureText(text).width <= room) return text
  while (text.length > 1 && ctx.measureText(text + '…').width > room) text = text.slice(0, -1)
  return text + '…'
}

// A colour typed for a swatch: kept when it is a colour, on a copy of the palette's swatches.
function typed(values, key, value) {
  const m = /^swatch(\d+)$/.exec(key)
  if (!m) { values[key] = value; return true }
  if (!/^#[0-9a-f]{6}$/i.test(value.trim())) return false
  const sw = [...(values.swatches ?? PALETTES.find(p => p.name === values.palette).swatches)]
  sw[+m[1]] = value.trim().toLowerCase()
  values.swatches = sw
  return true
}

// --- draw.js
// The style's drawing: the panel of dials at the left, the picture fitted and
// centred to its right. Moving a dial redraws the panel at once and the picture
// once the hand rests; the name is a text field the page lays over the canvas.

export default function draw({ canvas, theme, size, on, field, cursor }) {
  const ctx = canvas.getContext('2d')
  const glyphs = face(GLYPHS)
  // The ground follows the page's theme (The ridges kit), until Background is moved.
  const themed = () => (theme?.dark === false ? 'Paper' : 'Neutral dark')
  const values = { ...defaults(), ground: themed() }
  const scheme = theme?.dark === false ? 'paper' : 'dark'
  const ground = SCHEMES[scheme].ground
  const colours = {
    panel: theme?.inner ?? ground, line: theme?.line ?? '#3a3a36', text: theme?.text ?? '#e7e4e0',
    muted: theme?.muted ?? '#9a978f',
    // The page's sea is its ground (#161614 on dark), so the accent is the drawing's own water.
    accent: WATER[0],
  }
  const dials = panel(values, colours)
  let made = picture(glyphs, values)
  let drag = null, pending = 0, shownFields = new Set()

  function render() {
    const { width, height, dpr = 1 } = size
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr)
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, width, height)
    const room = width - dials.width
    const { w, h } = made.drawn.frame
    const scale = Math.min(room / w, height / h) * 0.92
    paint(ctx, made, scheme, { x: dials.width + (room - w * scale) / 2, y: (height - h * scale) / 2, scale })
    dials.paint(ctx, height)
    lay()
  }

  // Lay the page's text fields over the open text dials, and take away the rest.
  function lay() {
    if (!field) return
    const now = new Set()
    for (const h of dials.fields()) {
      now.add(h.dial.key)
      field(h.dial.key, { x: h.x0, y: h.y0, width: h.x1 - h.x0, height: h.y1 - h.y0, value: h.value ?? values[h.dial.key], title: h.dial.label })
    }
    for (const k of shownFields) if (!now.has(k)) field(k, null)
    shownFields = now
  }

  function remake(soon) {
    clearTimeout(pending)
    pending = setTimeout(() => { made = picture(glyphs, values); render() }, soon ? 120 : 0)
  }

  function set(hit, x) {
    values[hit.dial.key] = valueAt(hit, x)
    render()
    remake(true)
  }

  on?.('pointerdown', e => {
    const h = dials.hit(e.x, e.y)
    if (!h) return
    if (h.section) { dials.toggle(h.section); render() }
    else if (h.act) { h.act(values); render(); if (h.remake) remake() }
    else if (press(h, values)) { if (h.dial.presets) values.ground = themed(); render(); remake() }
    else if (h.dial.kind === 'button') { values.seed = Math.random().toString(36).slice(2, 8); remake() }
    else if (h.track) { drag = h; set(h, e.x) }
  })
  on?.('pointermove', e => {
    if (drag) return set(drag, e.x)
    cursor?.(dials.hit(e.x, e.y) ? 'pointer' : 'default')
  })
  on?.('pointerup', () => { if (drag) { drag = null; remake() } })
  on?.('wheel', e => { if (e.x < dials.width && dials.scrollBy(e.deltaY)) render() })
  on?.('field', ({ key, value, done }) => {
    if (!typed(values, key, value)) return
    if (done) remake(); else remake(true)
  })
  on?.('resize', render)
  render()
}

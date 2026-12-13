import { Arm, Energy, motion, type Pose } from "./Pose";
const ink = "#100e20";

export function Fighter({
  nyx,
  frame,
  pose,
}: {
  pose: Pose;
  nyx: boolean;
  frame: number;
}) {
  const light = nyx ? "#e8dbff" : "#ffce67";
  const skin = nyx ? "#ffdbcf" : "#ffb66b";
  const shade = nyx ? "#af688c" : "#c34a34";
  const accent = nyx ? "#a977ff" : "#ff351d";
  const { lean, tilt, lift } = motion(pose, frame);
  const fx = { pose, frame, light, accent };
  const eyeHeight =
    pose === "guard"
      ? 0.56
      : pose === "attack"
        ? 0.74
        : pose === "powerup"
          ? 1.27
          : 1;
  const wind = Math.sin(frame * 0.22) * 13;
  return (
    <g
      transform={nyx ? "translate(1080 0) scale(-1 1)" : undefined}
      stroke={ink}
      strokeWidth={9}
      strokeLinejoin="round"
      fill={ink}
    >
      <Energy {...fx} />
      <g transform={`translate(0 ${lift}) rotate(${lean} 420 850)`}>
        <g transform={`rotate(${tilt} 444 590)`}>
          {/* Back hair and streaming fabric */}
          {nyx && (
            <g transform={`rotate(${wind * 0.22} 430 300)`}>
              <path
                fill="#9875dc"
                d="M440 310Q250 20 -300 500Q80 354 212 394L-120 590Q120 566 283 466L-30 810Q415 640 440 310Z"
              />
              <path d="M395 311Q134 236 -76 423Q160 316 265 391L107 461Z" />
            </g>
          )}
          <path
            fill={shade}
            d="M337 445L230 740L-330 980V1800H1300L1100 1050L638 823L583 586Z"
          />
          <path d="M330 483L270 680L596 815L586 636Z" />
          {/* Face */}
          <path
            fill={skin}
            d="M274 337Q333 76 626 192L743 346L721 459L782 537L731 549L728 585L703 596L721 611L681 687Q666 708 633 696L489 633L373 532Z"
          />
          <path
            fill={shade}
            stroke="none"
            d="M324 344L715 327L674 401L540 450L484 521L575 502L505 550L591 642L685 674L658 698L491 628L346 536Z"
          />
          <path
            fill={light}
            stroke="none"
            d="M736 374L710 461L774 534L743 518L694 467Z"
          />
          <path
            d="M729 548L685 539L711 561ZM716 589L639 584L688 596Z"
            strokeWidth="3"
          />
          <path
            fill={shade}
            d="M448 475Q363 367 345 463Q354 559 438 554L458 523Z"
          />
          <path d="M373 464Q386 432 426 491L395 481L421 531Z" strokeWidth="3" />
          {pose === "hit" ? (
            <path d="M531 418L693 450L555 464L640 447ZM540 374L700 425L650 418Z" />
          ) : (
            <g
              transform={`translate(0 441) scale(1 ${eyeHeight}) translate(0 -441)`}
            >
              <path fill="white" d="M525 398L698 434L649 477L579 459Z" />
              <path
                fill={accent}
                d="M615 418L675 431Q670 481 632 467Q611 460 615 418Z"
              />
              <ellipse
                fill={pose === "powerup" ? "white" : ink}
                cx="645"
                cy="444"
                rx="7"
                ry="17"
              />
              <circle cx="657" cy="441" r="7" fill="white" stroke="none" />
              <path
                transform={`rotate(${pose === "attack" ? 9 : pose === "guard" ? 5 : 0} 695 426)`}
                d="M506 371L699 425L712 409L701 441L551 415ZM556 475L602 484L579 486Z"
                strokeWidth="3"
              />
              {pose === "powerup" && (
                <path
                  stroke="none"
                  fill="white"
                  d="M563 442L643 433L915 441L648 451Z"
                />
              )}
            </g>
          )}
          {nyx ? (
            <>
              <path
                fill={ink}
                d="M464 486L731 510L760 554L698 717L482 668L405 543Z"
              />
              <path
                fill="#593897"
                stroke="none"
                d="M517 520L725 523L747 557L661 636L707 564Z"
              />
              <path
                fill={light}
                d="M740 407L671 281L525 489L551 367L429 578L433 430L294 713L320 493L160 617L213 468L109 503Q179 408 184 281Q230 24 531 79Q761 62 815 367L724 274Z"
              />
              <path
                fill="#9778d2"
                stroke="none"
                d="M191 451L243 321L259 425L427 221L308 459L483 291L350 505L422 372L301 565L334 464L197 580L253 444Z"
              />
              <path
                d="M492 147L405 326L513 191L458 304L569 167L527 188Z"
                fill="#fff"
                stroke="none"
              />
              <path d="M306 289L502 329M335 349L465 263" strokeWidth="17" />
              <path fill={accent} d="M402 520L423 576L400 665L383 578Z" />
            </>
          ) : (
            <>
              <path d="M636 305L531 525L522 401L446 499L416 396L325 564L326 511L173 659L214 532L39 600L194 424L-13 446L189 321L42 238L270 253L144 76L346 193L311 5L463 133L575 -34L585 127L830 22L713 173L916 151L736 302L812 399Z" />
              <path
                stroke="none"
                fill="#42304a"
                d="M144 282L357 308L241 175L424 267L372 118L479 234L530 94L514 258L697 123L595 257L812 195L615 294L632 255L473 360L489 308L298 438L343 364L153 409L301 338Z"
              />
              <path
                stroke={light}
                strokeWidth="12"
                fill="none"
                d="M602 125L805 38L735 119M214 130L345 201M99 427L212 361"
              />
              <path
                fill={shade}
                stroke="none"
                d="M595 352L619 409L608 405ZM635 479L660 555L624 479Z"
              />
              <path stroke={light} d="M391 534V605M414 540V591" />
            </>
          )}
        </g>
        {/* Jacket and high collar */}
        <path d="M-300 905L261 683L624 761L928 850L1400 1230V1800H-300Z" />
        <path
          fill="#302542"
          d="M-50 993L204 761L500 874L619 1113L289 897ZM719 844L889 914L1167 1270L850 1011L743 1468Z"
        />
        <g transform={`rotate(${wind * 0.18} 370 727)`}>
          <path
            fill={accent}
            d="M452 703Q143 521 -305 625L-14 680L-215 799Q111 652 325 816Z"
          />
          <path
            fill={nyx ? "#392666" : "#df201b"}
            d="M131 689L172 549Q405 654 742 689L687 784L788 767L682 969L275 805Z"
          />
          <path
            fill={accent}
            stroke="none"
            d="M182 572Q409 667 720 701L653 763L300 641L493 749L169 642Z"
          />
          <path d="M270 690L640 830L754 791L631 881Z" stroke="none" />
          <path fill={light} stroke="none" d="M188 568L513 652L318 623Z" />
        </g>
      </g>
      <Arm {...fx} />
    </g>
  );
}

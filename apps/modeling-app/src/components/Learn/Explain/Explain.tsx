import { Section } from '../blocks';
import { getSectionAnchor } from '../links';
import { learnExplanations, type Explanation, type ExplanationId } from '../explanations';

type Props = {
    id: ExplanationId;
    /** Show the explanation's title as a section heading. Turn off when the page already has a heading for it. */
    showTitle?: boolean;
};

/** Shows one explanation from the learning material, on any page. Links in it open articles in the side panel. */
export const Explain = ({ id, showTitle = true }: Props) => {
    const { title, Body, framed }: Explanation = learnExplanations[id];
    return (
        // The anchor lets links open an article at this explanation, see links.ts.
        <div id={getSectionAnchor(id)} style={{ scrollMarginTop: 16 }}>
            {framed || !showTitle ? <Body /> : (
                <Section title={title()}>
                    <Body />
                </Section>
            )}
        </div>
    );
};

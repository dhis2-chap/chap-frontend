import { Section } from '../blocks';
import { learnExplanations, type Explanation, type ExplanationId } from '../explanations';

type Props = {
    id: ExplanationId;
    /** Show the explanation's title as a section heading. Turn off when the page already has a heading for it. */
    showTitle?: boolean;
};

/** Shows one explanation from the learning material, on any page. Links in it open articles in the side panel. */
export const Explain = ({ id, showTitle = true }: Props) => {
    const { title, Body, framed }: Explanation = learnExplanations[id];
    if (framed || !showTitle) return <Body />;
    return (
        <Section title={title()}>
            <Body />
        </Section>
    );
};

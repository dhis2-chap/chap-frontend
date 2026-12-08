import i18n from '@dhis2/d2-i18n';
import { ArticleLink } from '../blocks';
import { learnDefinitions, type DefinitionId } from '../explanations';

type Props = {
    id: DefinitionId;
    /** Add a link to the article that explains the term in full. */
    readMore?: boolean;
};

/** The one-sentence definition of a term, for form help, tooltips and inline explanations. */
export const Definition = ({ id, readMore = false }: Props) => {
    const { definition, article } = learnDefinitions[id];
    return (
        <>
            {definition()}
            {readMore && (
                <>
                    {' '}
                    <ArticleLink to={article}>{i18n.t('Read more')}</ArticleLink>
                </>
            )}
        </>
    );
};

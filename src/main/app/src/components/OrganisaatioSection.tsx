import { useCallback, useMemo } from 'react';

import { map } from 'lodash-es';

import { Field } from '#/src/components/formFields/Field';
import { Box } from '#/src/components/virkailija';
import { useHttpClient } from '#/src/contexts/HttpClientContext';
import { useUrls } from '#/src/contexts/UrlContext';
import { useIsOphVirkailija } from '#/src/hooks/useIsOphVirkailija';
import useLoadOptions from '#/src/hooks/useLoadOptions';
import useOrganisaatio from '#/src/hooks/useOrganisaatio';
import useOrganisaatioHierarkia from '#/src/hooks/useOrganisaatioHierarkia';
import { useUserLanguage } from '#/src/hooks/useUserLanguage';
import { getFirstLanguageValue } from '#/src/utils/languageUtils';
import getOrganisaatioByOid from '#/src/utils/organisaatio/getOrganisaatioByOid';
import { flattenHierarkia } from '#/src/utils/organisaatio/hierarkiaHelpers';

import { FormFieldAsyncSelect } from './formFields';
import { OPETUSHALLITUS_ORGANISAATIO_OID } from '../constants';

export const OrganisaatioSection = ({ organisaatioOid }) => {
  const language = useUserLanguage();
  const isOphVirkailija = useIsOphVirkailija();

  const { hierarkia, isLoading } = useOrganisaatioHierarkia(
    isOphVirkailija ? OPETUSHALLITUS_ORGANISAATIO_OID : organisaatioOid,
    {
      skipParents: true,
      enabled: true,
    }
  );

  const { organisaatio: oph, isLoading: ophIsLoading } = useOrganisaatio(
    OPETUSHALLITUS_ORGANISAATIO_OID
  );

  const options = useMemo(() => {
    const orgs = flattenHierarkia(hierarkia);
    if (isOphVirkailija && !ophIsLoading && oph) orgs.unshift(oph);

    return map(orgs, ({ oid, nimi }) => ({
      value: oid,
      label: `${getFirstLanguageValue(nimi, language)} (${oid})`,
    }));
  }, [hierarkia, language, isOphVirkailija, ophIsLoading, oph]);

  const loadOptions = useLoadOptions(options);

  const apiUrls = useUrls();
  const httpClient = useHttpClient();

  const loadLabel = useCallback(
    async oid => {
      const organisaatio = await getOrganisaatioByOid({
        oid,
        httpClient,
        apiUrls,
      });
      return `${getFirstLanguageValue(
        organisaatio?.nimi,
        language
      )} (${organisaatio?.oid})`;
    },
    [apiUrls, httpClient, language]
  );

  return (
    <Box>
      <Box mb={2}>
        <Field
          name="organisaatioOid"
          component={FormFieldAsyncSelect}
          loadOptions={loadOptions}
          loadLabel={loadLabel}
          isLoading={isLoading}
        />
      </Box>
    </Box>
  );
};
